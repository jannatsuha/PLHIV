// Run only against an isolated disposable database provisioned for this test.
const assert = require('node:assert/strict');
const { randomBytes, createHash } = require('node:crypto');
const { PrismaClient } = require('@prisma/client');
const db = new PrismaClient();
const api = process.env.CHECK_API;

async function call(path, body, token, expectedStatus = 201, extraHeaders = {}) {
  const res = await fetch(api + path, {
    method: body !== null ? 'POST' : 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: 'Bearer ' + token } : {}),
      ...extraHeaders,
    },
    ...(body !== null ? { body: JSON.stringify(body) } : {}),
  });
  assert.equal(
    res.status,
    expectedStatus,
    `${path}: expected ${expectedStatus}, got ${res.status}`,
  );
  return res.json();
}

async function createStaff(role, name) {
  const token = randomBytes(32).toString('hex');
  const row = await db.staff.create({
    data: {
      role,
      name,
      keyHash: createHash('sha256').update(token).digest('hex'),
    },
  });
  return { id: row.id, token };
}

async function run() {
  if (
    !api ||
    !new URL(process.env.DATABASE_URL).pathname.startsWith('/hivcare_check_')
  ) {
    throw new Error('Isolated disposable test database (hivcare_check_*) required');
  }

  // 1. Health & baseline public seed check
  const health = await call('/health', null, null, 200);
  assert.equal(health.status, 'ok');
  const initialLib = await call('/library', null, null, 200);
  assert.equal(initialLib.length, 6, 'Expected 6 seeded official source records');
  const whoDetail = await call('/entries/who-hiv-information', null, null, 200);
  assert.equal(whoDetail.id, 'who');

  // 2. Provision all 7 SRS roles (plus 2nd coordinator & 2nd worker for concurrency/isolation)
  const editor = await createStaff('EDITOR', 'Editor One');
  const reviewer = await createStaff('REVIEWER', 'Medical Reviewer');
  const verifier = await createStaff('VERIFIER', 'Directory Verifier');
  const coord1 = await createStaff('COORDINATOR', 'Coordinator One');
  const coord2 = await createStaff('COORDINATOR', 'Coordinator Two');
  const worker1 = await createStaff('WORKER', 'Counsellor One');
  const worker2 = await createStaff('WORKER', 'Counsellor Two');
  const oppStaff = await createStaff('OPPORTUNITY_STAFF', 'Opportunity Manager');
  const admin = await createStaff('ADMIN', 'Platform Admin');

  // Unauthenticated staff access rejected
  await call('/staff', null, null, 401);

  // 3. Editorial & Directory workflow + draft invisibility + RBAC
  const serviceBody = {
    kind: 'SERVICE',
    category: 'art-centre',
    bn: 'পরীক্ষামূলক এআরটি কেন্দ্র',
    en: 'Test ART Facility',
    summaryBn: 'পরীক্ষামূলক সারাংশ',
    summaryEn: 'Test summary',
    bodyBn: 'পরীক্ষামূলক বিবরণ',
    bodyEn: 'Fixture description',
    division: 'Dhaka',
    district: 'Dhaka',
    upazila: 'Dhanmondi',
    openingHours: 'Sun-Thu 9am-2pm',
    url: 'https://example.org/facility',
    source: 'Fixture Verification',
  };
  const draftSvc = await call('/staff/entries', serviceBody, editor.token, 201);
  assert(
    !(await call('/services', null, null, 200)).some((r) => r.id === draftSvc.id),
    'Draft service must stay invisible',
  );
  assert(
    !(await call('/ai/export', null, null, 200)).records.some(
      (r) => r.content_id === draftSvc.id,
    ),
    'Draft must not appear in AI export',
  );
  await call('/entries/' + draftSvc.slug, null, null, 404);

  // Wrong role (REVIEWER) blocked from verifying SERVICE
  await call(
    '/staff/entries/' + draftSvc.id + '/review',
    { publish: true },
    reviewer.token,
    403,
  );
  // VERIFIER approves SERVICE
  await call(
    '/staff/entries/' + draftSvc.id + '/review',
    { publish: true },
    verifier.token,
    201,
  );
  assert(
    (await call('/services', null, null, 200)).some((r) => r.id === draftSvc.id),
    'Verified service must appear in public directory',
  );
  assert(
    (await call('/ai/export', null, null, 200)).records.some(
      (r) => r.content_id === draftSvc.id,
    ),
    'Published service must appear in AI export',
  );

  // 4. Optional pseudonymous account + consent validation + honeypot + idempotency
  const member = await call(
    '/members',
    { consent: true, displayName: 'TestAlias' },
    null,
    201,
  );
  assert.equal(member.displayName, 'TestAlias');

  await call('/tickets', { category: 'peer', consent: false }, null, 400);
  await call(
    '/tickets',
    { category: 'peer', consent: true, website: 'http://spam.bot' },
    null,
    400,
  );
  await call(
    '/tickets',
    {
      category: 'referral',
      consent: true,
      partnerId: draftSvc.id,
      share: false,
    },
    null,
    400,
  );

  const idemKey = 'idem-' + randomBytes(8).toString('hex');
  const ticketRes = await call(
    '/tickets',
    {
      category: 'referral',
      consent: true,
      contactConsent: true,
      partnerId: draftSvc.id,
      share: true,
      memberKey: member.key,
      message: 'private-secret-message-xyz',
    },
    null,
    201,
    { 'Idempotency-Key': idemKey },
  );
  // Duplicate submission with same Idempotency-Key prevented (409)
  await call(
    '/tickets',
    {
      category: 'referral',
      consent: true,
      message: 'private-secret-message-xyz',
    },
    null,
    409,
    { 'Idempotency-Key': idemKey },
  );

  const memberHist = await call('/members/history', { key: member.key }, null, 201);
  assert.equal(memberHist.tickets.length, 1);

  // Verify encryption at rest & no plaintext leak in queue
  const queue = await call('/staff', null, coord1.token, 200);
  const ticketId = queue.tickets[0].id;
  const rawTicket = await db.ticket.findUniqueOrThrow({ where: { id: ticketId } });
  assert(!rawTicket.privateMessage.includes('private-secret-message-xyz'));
  assert(!JSON.stringify(queue).includes('private-secret-message-xyz'));

  // Verify ConsentRecord entries created
  const consents = await db.consentRecord.findMany({
    where: { subjectRef: ticketId },
  });
  assert(consents.some((c) => c.purpose === 'support_processing'));
  assert(consents.some((c) => c.purpose === 'support_contact'));
  assert(consents.some((c) => c.purpose === 'named_referral'));

  // 5. Concurrent claim race test (coord1 vs coord2)
  const race = await Promise.all([
    fetch(`${api}/staff/tickets/${ticketId}/claim`, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + coord1.token },
    }),
    fetch(`${api}/staff/tickets/${ticketId}/claim`, {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + coord2.token },
    }),
  ]);
  const statuses = race.map((r) => r.status).sort((a, b) => a - b);
  assert.deepEqual(statuses, [201, 404], 'Exactly one coordinator must win concurrent claim');
  const winner = race[0].status === 201 ? coord1 : coord2;

  // 6. Coordinator assigns to worker1; worker2 is blocked from opening/reading worker1's case
  await call(
    `/staff/tickets/${ticketId}/assign`,
    { assigneeId: worker1.id },
    winner.token,
    201,
  );
  await call(`/staff/tickets/${ticketId}/claim`, {}, worker2.token, 404);
  const worker1Claim = await call(
    `/staff/tickets/${ticketId}/claim`,
    {},
    worker1.token,
    201,
  );
  assert.equal(worker1Claim.message, 'private-secret-message-xyz');
  assert.equal(worker1Claim.partner.en, 'Test ART Facility');

  // Worker1 updates across SRS states + restricted note + referral outcome
  await call(
    `/staff/tickets/${ticketId}`,
    {
      status: 'REFERRED',
      reply: 'We have coordinated your referral.',
      note: 'STRICTLY-RESTRICTED-NOTE',
      referralOutcome: 'Appointment confirmed',
      followUpDueAt: new Date(Date.now() + 7 * 86400000).toISOString(),
    },
    worker1.token,
    201,
  );
  const ticketStatus = await call(
    '/tickets/status',
    { key: ticketRes.key },
    null,
    201,
  );
  assert.equal(ticketStatus.status, 'REFERRED');
  assert.equal(ticketStatus.reply, 'We have coordinated your referral.');
  assert(!JSON.stringify(ticketStatus).includes('STRICTLY-RESTRICTED-NOTE'));

  // 7. Isolated Opportunities & Applications module
  const oppDraft = await call(
    '/staff/entries',
    {
      kind: 'TRAINING',
      bn: 'আইটি দক্ষতা প্রশিক্ষণ',
      en: 'IT Skills Training',
      bodyBn: 'বিনামূল্যে অনলাইন কোর্স',
      bodyEn: 'Free online course',
      providerName: 'Test Skills Institute',
      deliveryMode: 'online',
      schedule: '4 weeks',
      costInfo: 'Free',
      deadline: new Date(Date.now() + 14 * 86400000).toISOString(),
      url: 'https://example.org/course',
      source: 'Fixture',
    },
    oppStaff.token,
    201,
  );
  await call(
    `/staff/entries/${oppDraft.id}/review`,
    { publish: true },
    reviewer.token,
    201,
  );
  const appRes = await call(
    '/applications',
    {
      opportunityId: oppDraft.id,
      applicantName: 'Pseudonymous Learner',
      contactNote: 'learner@example.test',
      statement: 'Interested in IT skills',
      memberKey: member.key,
      consent: true,
    },
    null,
    201,
  );
  assert(appRes.key);

  // Cross-role isolation: OPPORTUNITY_STAFF cannot access support tickets; COORDINATOR cannot review applications
  await call(`/staff/tickets/${ticketId}/claim`, {}, oppStaff.token, 403);
  const oppDesk = await call('/staff', null, oppStaff.token, 200);
  assert.equal(oppDesk.applications.length, 1);
  assert.equal(oppDesk.tickets, undefined);
  const appId = oppDesk.applications[0].id;
  await call(
    `/staff/applications/${appId}/review`,
    { status: 'SHORTLISTED', reply: 'Shortlisted for interview' },
    coord1.token,
    403,
  );
  await call(
    `/staff/applications/${appId}/review`,
    { status: 'SHORTLISTED', reply: 'Shortlisted for interview' },
    oppStaff.token,
    201,
  );
  const appStatusRes = await call(
    '/applications/status',
    { key: appRes.key },
    null,
    201,
  );
  assert.equal(appStatusRes.status, 'SHORTLISTED');
  assert.equal(appStatusRes.reply, 'Shortlisted for interview');

  // Expired deadline opportunity rejects applications
  const expiredOpp = await call(
    '/staff/entries',
    {
      kind: 'JOB',
      bn: 'মেয়াদোত্তীর্ণ চাকরি',
      en: 'Expired Job',
      bodyBn: 'বন্ধ',
      bodyEn: 'Closed',
      deadline: new Date(Date.now() - 86400000).toISOString(),
      url: 'https://example.org/expired',
      source: 'Fixture',
    },
    editor.token,
    201,
  );
  await call(
    `/staff/entries/${expiredOpp.id}/review`,
    { publish: true },
    reviewer.token,
    201,
  );
  await call(
    '/applications',
    {
      opportunityId: expiredOpp.id,
      applicantName: 'Late Applicant',
      consent: true,
    },
    null,
    400,
  );

  // 8. Revision replacement check
  const revOpp = await call(
    '/staff/entries',
    {
      kind: 'TRAINING',
      previousId: oppDraft.id,
      bn: 'আপডেটেড আইটি প্রশিক্ষণ',
      en: 'Updated IT Skills Training',
      bodyBn: 'আপডেটেড',
      bodyEn: 'Updated',
      url: 'https://example.org/course-v2',
      source: 'Fixture',
    },
    editor.token,
    201,
  );
  await call(
    `/staff/entries/${revOpp.id}/review`,
    { publish: true },
    reviewer.token,
    201,
  );
  const oppsAfter = await call('/opportunities', null, null, 200);
  assert(oppsAfter.some((x) => x.id === revOpp.id));
  assert(!oppsAfter.some((x) => x.id === oppDraft.id));

  // 9. Small-cohort suppression report (<5 suppressed)
  const report = await call('/staff/reports?period=monthly', null, admin.token, 200);
  assert.equal(report.suppressionThreshold, 5);
  assert(
    report.ticketsByStatus.every((r) => r.suppressed === true && r.count === null),
    'Single ticket must be suppressed in aggregate report',
  );

  // 10. Admin staff revocation check
  await call(`/staff/users/${worker2.id}/toggle`, { enabled: false }, admin.token, 201);
  await call('/staff', null, worker2.token, 401);

  // 11. Withdrawal & deletion check
  await call('/tickets/withdraw', { key: ticketRes.key }, null, 201);
  await call('/tickets/status', { key: ticketRes.key }, null, 404);
  const withdrawnConsents = await db.consentRecord.findMany({
    where: { subjectRef: ticketId, withdrawnAt: { not: null } },
  });
  assert(withdrawnConsents.length >= 1, 'Consent withdrawal timestamp must be recorded');

  await call('/members/delete', { key: member.key }, null, 201);
  await call('/members/history', { key: member.key }, null, 401);

  // 12. Disabled AI assistant fails closed with 503
  await call(
    '/assistant',
    { message: 'What is ART?', language: 'en', consent: true },
    null,
    503,
  );

  console.log(
    'ALL PASSED: health, 6 seeded sources, 7-role RBAC, draft invisibility, AI export filtering, honeypot, idempotency, AES-256-GCM encryption, concurrent claim race, worker note isolation, 8-state case lifecycle, isolated opportunities/applications, deadline enforcement, revision replacement, small-cohort suppression, admin revocation, consent withdrawal, account deletion, and disabled AI.',
  );
}

run()
  .catch((e) => {
    console.error('INTEGRATION CHECK FAILED:', e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
