import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  NotFoundException,
  Param,
  Post,
  Query,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApplicationState,
  CaseState,
  Kind,
  Prisma,
  Role,
  WorkflowStatus,
} from '@prisma/client';
import { createHash, randomBytes } from 'node:crypto';
import { Throttle } from '@nestjs/throttler';
import { hashPassword, verifyPassword } from './password';
import { seal, readPrivate } from './private-text';
import { Store } from './store';

const hash = (key: string) => createHash('sha256').update(key).digest('hex');

function normalizeEmail(value: unknown): string {
  const email = field(value, 160).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new BadRequestException('Valid email address required');
  }
  return email;
}

function validPassword(value: unknown): string {
  if (typeof value !== 'string' || value.length < 8 || value.length > 128) {
    throw new BadRequestException('Password must be 8–128 characters');
  }
  return value;
}

function field(value: unknown, max: number): string {
  if (typeof value !== 'string' || !value.trim() || value.length > max) {
    throw new BadRequestException('Invalid field');
  }
  return value.trim();
}

function optionalField(value: unknown, max: number): string {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value !== 'string' || value.length > max) {
    throw new BadRequestException('Invalid optional field');
  }
  return value.trim();
}

function optionalDate(value: unknown): Date | null {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value !== 'string') {
    throw new BadRequestException('Invalid date');
  }
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw new BadRequestException('Invalid date');
  }
  return d;
}

function pick<T extends string>(value: unknown, choices: readonly T[]): T {
  if (!choices.includes(value as T)) {
    throw new BadRequestException('Invalid selection');
  }
  return value as T;
}

function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return base || 'entry-' + randomBytes(4).toString('hex');
}

function sanitizeImageUrl(value: unknown): string {
  const raw = optionalField(value, 1500);
  if (!raw) return '';
  if (raw.startsWith('/images/') || raw.startsWith('/gateway/media/')) {
    if (raw.includes('..')) throw new BadRequestException('Invalid image path');
    return raw;
  }
  if (URL.canParse(raw) && new URL(raw).protocol === 'https:') {
    return raw;
  }
  throw new BadRequestException('Invalid image URL');
}

function hasValidImageMagic(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === 'image/png') {
    return (
      buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47
    );
  }
  if (mime === 'image/jpeg' || mime === 'image/jpg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === 'image/webp') {
    return (
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }
  return false;
}

const OPPORTUNITY_KINDS: readonly Kind[] = [
  Kind.TRAINING,
  Kind.JOB,
  Kind.INTERNSHIP,
  Kind.SCHOLARSHIP,
];

const liveWhere = (): Prisma.EntryWhereInput => ({
  published: true,
  workflowStatus: WorkflowStatus.PUBLISHED,
  OR: [{ reviewDue: null }, { reviewDue: { gt: new Date() } }],
});

const PUBLIC_ENTRY_SELECT = {
  id: true,
  slug: true,
  kind: true,
  category: true,
  bn: true,
  en: true,
  summaryBn: true,
  summaryEn: true,
  bodyBn: true,
  bodyEn: true,
  source: true,
  sourceTitle: true,
  url: true,
  imageUrl: true,
  sourcePublishedAt: true,
  countryApplicability: true,
  division: true,
  district: true,
  upazila: true,
  address: true,
  publicPhone: true,
  publicEmail: true,
  openingHours: true,
  eligibility: true,
  referralRules: true,
  languages: true,
  accessibility: true,
  temporarilyUnavailable: true,
  providerName: true,
  deliveryMode: true,
  schedule: true,
  costInfo: true,
  deadline: true,
  version: true,
  reviewerRole: true,
  reviewedAt: true,
  reviewDue: true,
  workflowStatus: true,
  updatedAt: true,
} satisfies Prisma.EntrySelect;

function applySmallCohortSuppression(
  rows: Array<{ label: string; count: number }>,
  threshold = 5,
) {
  const small = rows.filter((r) => r.count > 0 && r.count < threshold);
  const large = rows
    .filter((r) => r.count >= threshold)
    .sort((a, b) => a.count - b.count);

  const suppressedLabels = new Set(small.map((r) => r.label));
  // Complementary suppression: if exactly 1 small bucket exists alongside
  // larger buckets, suppress the smallest large bucket too so the small count
  // cannot be deduced by subtracting from any total.
  if (small.length === 1 && large.length > 0) {
    suppressedLabels.add(large[0].label);
  }

  return rows.map((r) => ({
    label: r.label,
    count: suppressedLabels.has(r.label) ? null : r.count,
    suppressed: suppressedLabels.has(r.label),
  }));
}

@Controller('v1')
export class PortalController {
  constructor(private readonly db: Store) {}

  private async staff(auth: string | undefined, roles: Role[]) {
    if (!auth?.startsWith('Bearer ') || auth.length > 200) {
      throw new UnauthorizedException();
    }
    const tokenHash = hash(auth.slice(7));
    const now = new Date();
    const user = await this.db.staff.findFirst({
      where: {
        enabled: true,
        OR: [
          { keyHash: tokenHash },
          {
            sessionTokenHash: tokenHash,
            sessionExpiresAt: { gt: now },
          },
        ],
      },
    });
    if (!user) throw new UnauthorizedException();
    if (!roles.includes(user.role)) throw new ForbiddenException();
    return user;
  }

  private async member(keyOrToken: unknown) {
    const tokenHash = hash(field(keyOrToken, 120));
    const now = new Date();
    const account = await this.db.member.findFirst({
      where: {
        OR: [
          { keyHash: tokenHash },
          {
            sessionTokenHash: tokenHash,
            sessionExpiresAt: { gt: now },
          },
        ],
      },
    });
    if (!account || account.blocked) throw new UnauthorizedException();
    return account;
  }

  private async ticket(value: unknown) {
    const token = field(value, 100);
    const result = await this.db.ticket.findFirst({
      where: { keyHash: hash(token), expiresAt: { gt: new Date() } },
    });
    if (!result) throw new NotFoundException();
    return result;
  }

  private async application(value: unknown) {
    const token = field(value, 100);
    const result = await this.db.application.findFirst({
      where: { keyHash: hash(token), expiresAt: { gt: new Date() } },
      include: { opportunity: { select: { bn: true, en: true, slug: true } } },
    });
    if (!result) throw new NotFoundException();
    return result;
  }

  @Post('analytics/visit')
  @Throttle({ default: { limit: 60, ttl: 60000 } })
  async recordVisit(@Body() b: Record<string, unknown>) {
    const rawRoute = optionalField(b.route, 120) || '/';
    const route = rawRoute.split('?')[0].split('#')[0].slice(0, 80) || '/';
    if (route.startsWith('/staff') || route.startsWith('/admin')) {
      return { ok: true };
    }
    const lang = b.lang === 'bn' ? 'bn' : 'en';
    const day = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Dhaka',
    }).format(new Date());
    await this.db.pageVisit.upsert({
      where: { route_lang_day: { route, lang, day } },
      update: { count: { increment: 1 } },
      create: { route, lang, day, count: 1 },
    });
    return { ok: true };
  }

  @Get('health')
  async health() {
    await this.db.$queryRaw`SELECT 1`;
    return {
      status: 'ok',
      apiVersion: '1.0',
      database: 'ok',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('availability')
  async availability() {
    const operator = await this.db.staff.findFirst({
      where: {
        role: { in: [Role.COORDINATOR, Role.ADMIN] },
        enabled: true,
      },
      select: { id: true },
    });
    return {
      staffed: Boolean(operator),
      hours: process.env.SUPPORT_HOURS || 'Sun–Thu 09:00–17:00 BST',
      languages: ['bn', 'en'],
      isEmergencyService: false,
    };
  }

  @Get('media/:id')
  async serveMedia(
    @Param('id') id: string,
    @Res()
    res: {
      setHeader(name: string, value: string): void;
      send(body: Buffer): void;
    },
  ) {
    const cleanId = field(id, 80);
    const media = await this.db.uploadedImage.findUnique({
      where: { id: cleanId },
    });
    if (!media) throw new NotFoundException('Image not found');
    res.setHeader('Content-Type', media.mimeType);
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(Buffer.from(media.data));
  }

  @Post('staff/media/upload')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  async uploadMedia(
    @Headers('authorization') auth: string,
    @Body() b: Record<string, unknown>,
  ) {
    const u = await this.staff(auth, [Role.ADMIN, Role.EDITOR]);
    const raw = typeof b.dataUrl === 'string' ? b.dataUrl.trim() : '';
    const match = raw.match(
      /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=\s]+)$/,
    );
    if (!match) {
      throw new BadRequestException(
        'Upload a valid PNG, JPEG, or WebP image file',
      );
    }
    const mimeType = match[1] === 'image/jpg' ? 'image/jpeg' : match[1];
    const buffer = Buffer.from(match[2].replace(/\s+/g, ''), 'base64');
    if (buffer.length === 0 || buffer.length > 2.5 * 1024 * 1024) {
      throw new BadRequestException('Image must be smaller than 2.5 MB');
    }
    if (!hasValidImageMagic(buffer, mimeType)) {
      throw new BadRequestException('Invalid image binary format');
    }
    const saved = await this.db.uploadedImage.create({
      data: {
        mimeType,
        data: new Uint8Array(buffer),
      },
      select: { id: true },
    });
    await this.db.audit.create({
      data: {
        actor: u.id,
        action: 'upload_media',
        target: saved.id,
        metadata: JSON.stringify({ mimeType, bytes: buffer.length }),
      },
    });
    return {
      id: saved.id,
      url: `/gateway/media/${saved.id}`,
    };
  }

  @Get('library')
  library(
    @Query('q') q?: string,
    @Query('kind') kind?: string,
    @Query('category') category?: string,
    @Query('division') division?: string,
    @Query('district') district?: string,
  ) {
    const where: Prisma.EntryWhereInput = { ...liveWhere() };
    if (kind && Object.values(Kind).includes(kind as Kind)) {
      where.kind = kind as Kind;
    }
    if (category?.trim()) {
      where.category = category.trim();
    }
    if (division?.trim()) {
      where.division = division.trim();
    }
    if (district?.trim()) {
      where.district = district.trim();
    }
    if (q?.trim()) {
      const term = q.trim();
      where.AND = [
        {
          OR: [
            { bn: { contains: term, mode: 'insensitive' } },
            { en: { contains: term, mode: 'insensitive' } },
            { summaryBn: { contains: term, mode: 'insensitive' } },
            { summaryEn: { contains: term, mode: 'insensitive' } },
            { bodyBn: { contains: term, mode: 'insensitive' } },
            { bodyEn: { contains: term, mode: 'insensitive' } },
            { source: { contains: term, mode: 'insensitive' } },
            { district: { contains: term, mode: 'insensitive' } },
            { division: { contains: term, mode: 'insensitive' } },
          ],
        },
      ];
    }
    return this.db.entry.findMany({
      where,
      orderBy: [{ kind: 'asc' }, { source: 'asc' }, { en: 'asc' }],
      select: PUBLIC_ENTRY_SELECT,
    });
  }

  @Get('entries/:slugOrId')
  async entryDetail(@Param('slugOrId') slugOrId: string) {
    const key = field(slugOrId, 120);
    const item = await this.db.entry.findFirst({
      where: {
        ...liveWhere(),
        OR: [{ slug: key }, { id: key }],
      },
      select: PUBLIC_ENTRY_SELECT,
    });
    if (!item) throw new NotFoundException();
    return item;
  }

  @Get('services')
  services(
    @Query('q') q?: string,
    @Query('category') category?: string,
    @Query('division') division?: string,
    @Query('district') district?: string,
  ) {
    return this.library(q, Kind.SERVICE, category, division, district);
  }

  @Get('news')
  news(@Query('q') q?: string, @Query('category') category?: string) {
    const where: Prisma.EntryWhereInput = {
      ...liveWhere(),
      kind: Kind.NEWS,
    };
    if (category?.trim()) {
      where.category = category.trim();
    }
    if (q?.trim()) {
      const term = q.trim();
      where.AND = [
        {
          OR: [
            { bn: { contains: term, mode: 'insensitive' } },
            { en: { contains: term, mode: 'insensitive' } },
            { summaryBn: { contains: term, mode: 'insensitive' } },
            { summaryEn: { contains: term, mode: 'insensitive' } },
            { bodyBn: { contains: term, mode: 'insensitive' } },
            { bodyEn: { contains: term, mode: 'insensitive' } },
            { source: { contains: term, mode: 'insensitive' } },
          ],
        },
      ];
    }
    return this.db.entry.findMany({
      where,
      orderBy: [{ sourcePublishedAt: 'desc' }, { createdAt: 'desc' }],
      select: PUBLIC_ENTRY_SELECT,
    });
  }

  @Get('plhiv')
  async plhiv() {
    const [centres, globalOrgs, globalBriefs] = await Promise.all([
      this.db.entry.findMany({
        where: { ...liveWhere(), kind: Kind.SERVICE },
        orderBy: [{ division: 'asc' }, { district: 'asc' }, { en: 'asc' }],
        select: PUBLIC_ENTRY_SELECT,
      }),
      this.db.entry.findMany({
        where: { ...liveWhere(), category: 'global-org' },
        orderBy: { en: 'asc' },
        select: PUBLIC_ENTRY_SELECT,
      }),
      this.db.entry.findMany({
        where: { ...liveWhere(), category: 'hiv-global' },
        orderBy: { updatedAt: 'desc' },
        select: PUBLIC_ENTRY_SELECT,
      }),
    ]);
    return { centres, globalOrgs, globalBriefs };
  }

  @Get('opportunities')
  async opportunities(
    @Query('q') q?: string,
    @Query('kind') kind?: string,
    @Query('mode') mode?: string,
  ) {
    const where: Prisma.EntryWhereInput = {
      ...liveWhere(),
      kind:
        kind && OPPORTUNITY_KINDS.includes(kind as Kind)
          ? (kind as Kind)
          : { in: [...OPPORTUNITY_KINDS] },
    };
    if (mode?.trim()) {
      where.deliveryMode = mode.trim();
    }
    if (q?.trim()) {
      const term = q.trim();
      where.AND = [
        {
          OR: [
            { bn: { contains: term, mode: 'insensitive' } },
            { en: { contains: term, mode: 'insensitive' } },
            { bodyBn: { contains: term, mode: 'insensitive' } },
            { bodyEn: { contains: term, mode: 'insensitive' } },
            { providerName: { contains: term, mode: 'insensitive' } },
            { source: { contains: term, mode: 'insensitive' } },
          ],
        },
      ];
    }
    const items = await this.db.entry.findMany({
      where,
      orderBy: [{ deadline: 'asc' }, { createdAt: 'desc' }],
      select: PUBLIC_ENTRY_SELECT,
    });
    const now = Date.now();
    return items.map((item) => ({
      ...item,
      isOpen: !item.deadline || item.deadline.getTime() > now,
    }));
  }

  @Get('ai/export')
  async aiExport() {
    const items = await this.db.entry.findMany({
      where: liveWhere(),
      orderBy: [{ kind: 'asc' }, { updatedAt: 'desc' }],
      select: PUBLIC_ENTRY_SELECT,
    });
    return {
      schemaVersion: '1.0',
      generatedAt: new Date().toISOString(),
      disclaimer:
        'Approved public records only. No private cases, accounts, or staff credentials are included.',
      records: items.map((e) => ({
        content_id: e.id,
        slug: e.slug ?? e.id,
        kind: e.kind,
        category: e.category || e.kind.toLowerCase(),
        title_bn: e.bn,
        title_en: e.en,
        summary_bn: e.summaryBn,
        summary_en: e.summaryEn,
        body_bn: e.bodyBn,
        body_en: e.bodyEn,
        source_name: e.source,
        source_title: e.sourceTitle || e.en,
        source_url: e.url,
        publication_date: e.sourcePublishedAt?.toISOString() ?? null,
        last_reviewed_date: e.reviewedAt?.toISOString() ?? null,
        next_review_date: e.reviewDue?.toISOString() ?? null,
        country_applicability: e.countryApplicability,
        reviewer_role: e.reviewerRole ?? 'source-index',
        version: e.version,
        approval_status: e.workflowStatus,
        ...(e.kind === Kind.SERVICE
          ? {
              location: {
                division: e.division,
                district: e.district,
                upazila: e.upazila,
                address: e.address,
              },
              opening_hours: e.openingHours,
              eligibility: e.eligibility,
              temporarily_unavailable: e.temporarilyUnavailable,
            }
          : {}),
      })),
    };
  }

  // --- Optional Pseudonymous Accounts (Email + Password OR Anonymous Key) ---

  @Post('members/register')
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  async registerWithEmail(@Body() b: Record<string, unknown>) {
    if (b.consent !== true) throw new BadRequestException('Consent required');
    const email = normalizeEmail(b.email);
    const password = validPassword(b.password);
    const displayName = optionalField(b.displayName, 60) || email.split('@')[0];

    const existing = await this.db.member.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const key = randomBytes(32).toString('base64url');
    const sessionToken = randomBytes(32).toString('base64url');
    const now = new Date();
    const sessionExpiresAt = new Date(now.getTime() + 24 * 3600 * 1000);

    const created = await this.db.$transaction(async (tx) => {
      const m = await tx.member.create({
        data: {
          keyHash: hash(key),
          displayName,
          email,
          passwordHash: hashPassword(password),
          sessionTokenHash: hash(sessionToken),
          sessionExpiresAt,
          lastLoginAt: now,
          consentVersion: 'optional-account-v2',
        },
      });
      await tx.consentRecord.create({
        data: {
          subjectRef: m.id,
          purpose: 'account_creation',
          dataCategories: 'display_name_email_and_hashed_password',
          recipient: 'HIV Care BD',
          consentVersion: 'optional-account-v2',
        },
      });
      await tx.audit.create({
        data: {
          actor: m.id,
          action: 'user_register',
          target: 'account',
        },
      });
      return m;
    });

    return {
      token: sessionToken,
      key,
      displayName: created.displayName,
      email: created.email,
    };
  }

  @Post('members/login')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async loginMember(@Body() b: Record<string, unknown>) {
    const email = normalizeEmail(b.email);
    const password = validPassword(b.password);

    const account = await this.db.member.findUnique({ where: { email } });
    if (!account || !verifyPassword(password, account.passwordHash)) {
      throw new UnauthorizedException('Invalid email or password');
    }
    if (account.blocked) {
      throw new ForbiddenException(
        'This account has been blocked by an administrator',
      );
    }

    const sessionToken = randomBytes(32).toString('base64url');
    const now = new Date();
    const sessionExpiresAt = new Date(now.getTime() + 24 * 3600 * 1000);

    await this.db.$transaction([
      this.db.member.update({
        where: { id: account.id },
        data: {
          sessionTokenHash: hash(sessionToken),
          sessionExpiresAt,
          lastLoginAt: now,
        },
      }),
      this.db.audit.create({
        data: {
          actor: account.id,
          action: 'user_login',
          target: 'account',
        },
      }),
    ]);

    return {
      token: sessionToken,
      displayName: account.displayName,
      email: account.email,
    };
  }

  @Post('members')
  @Throttle({ default: { limit: 4, ttl: 60000 } })
  async register(
    @Body('consent') consent: unknown,
    @Body('displayName') displayName?: unknown,
  ) {
    if (consent !== true) throw new BadRequestException('Consent required');
    const alias = optionalField(displayName, 60) || null;
    const key = randomBytes(32).toString('base64url');
    const created = await this.db.$transaction(async (tx) => {
      const m = await tx.member.create({
        data: {
          keyHash: hash(key),
          displayName: alias,
          consentVersion: 'optional-account-v1',
        },
      });
      await tx.consentRecord.create({
        data: {
          subjectRef: m.id,
          purpose: 'account_creation',
          dataCategories: 'pseudonymous_key_and_optional_display_name',
          recipient: 'HIV Care BD',
          consentVersion: 'optional-account-v1',
        },
      });
      return m;
    });
    return { key, displayName: created.displayName };
  }

  @Post('members/history')
  async history(@Body('key') key: unknown, @Body('token') token?: unknown) {
    const m = await this.member(token || key);
    const now = new Date();
    const [tickets, applications] = await Promise.all([
      this.db.ticket.findMany({
        where: { memberId: m.id, expiresAt: { gt: now } },
        select: { category: true, status: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.db.application.findMany({
        where: { memberId: m.id, expiresAt: { gt: now } },
        select: {
          status: true,
          createdAt: true,
          opportunity: { select: { bn: true, en: true, kind: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);
    return {
      displayName: m.displayName,
      email: m.email,
      tickets,
      applications,
    };
  }

  @Post('members/delete')
  async removeMember(
    @Body('key') key: unknown,
    @Body('token') token?: unknown,
  ) {
    const m = await this.member(token || key);
    await this.db.$transaction([
      this.db.consentRecord.updateMany({
        where: { subjectRef: m.id, withdrawnAt: null },
        data: { withdrawnAt: new Date() },
      }),
      this.db.member.deleteMany({ where: { id: m.id } }),
      this.db.audit.create({
        data: {
          actor: m.id,
          action: 'user_self_delete',
          target: 'account',
        },
      }),
    ]);
    return { deleted: true };
  }

  // --- Private Human Support & Referral Tickets ---

  @Post('tickets')
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  async open(
    @Body() b: Record<string, unknown>,
    @Headers('idempotency-key') idempotencyHeader?: string,
  ) {
    // Honeypot spam trap
    if (typeof b.website === 'string' && b.website.trim() !== '') {
      throw new BadRequestException('Invalid submission');
    }
    if (!(await this.availability()).staffed) {
      throw new BadRequestException('Support intake is not staffed');
    }
    const category = pick(b.category, [
      'peer',
      'counselling',
      'referral',
      'legal',
      'career',
      'correction',
      'contact',
    ] as const);
    if (b.consent !== true) throw new BadRequestException('Consent required');

    const preferredLanguage =
      b.language === 'en' || b.preferredLanguage === 'en' ? 'en' : 'bn';
    const contactConsent = b.contactConsent === true;

    const rawIdempotency =
      idempotencyHeader ||
      (typeof b.idempotencyKey === 'string' ? b.idempotencyKey : '');
    const idempotencyKey = rawIdempotency.trim()
      ? hash('ticket:' + rawIdempotency.trim().slice(0, 128))
      : null;

    if (idempotencyKey) {
      const existing = await this.db.ticket.findUnique({
        where: { idempotencyKey },
        select: { id: true },
      });
      if (existing) {
        throw new ConflictException('Duplicate request already received');
      }
    }

    const memberId = b.memberKey ? (await this.member(b.memberKey)).id : null;
    const privateMessage = b.message ? seal(field(b.message, 1000)) : null;

    let partnerId: string | null = null;
    let partnerName = '';
    if (b.partnerId) {
      partnerId = field(b.partnerId, 100);
      const partnerEntry = await this.db.entry.findFirst({
        where: { ...liveWhere(), kind: Kind.SERVICE, id: partnerId },
        select: { id: true, en: true },
      });
      if (category !== 'referral' || b.share !== true || !partnerEntry) {
        throw new BadRequestException(
          'Approved destination and explicit consent required',
        );
      }
      partnerName = partnerEntry.en;
    }

    const key = randomBytes(24).toString('base64url');
    const expiresAt = new Date(Date.now() + 30 * 86400000);

    await this.db.$transaction(async (tx) => {
      const created = await tx.ticket.create({
        data: {
          keyHash: hash(key),
          idempotencyKey,
          category,
          preferredLanguage,
          contactConsent,
          memberId,
          privateMessage,
          partnerId,
          partnerConsentAt: partnerId ? new Date() : null,
          consentVersion: 'anonymous-mailbox-v2',
          expiresAt,
        },
      });
      await tx.consentRecord.create({
        data: {
          subjectRef: created.id,
          purpose: 'support_processing',
          dataCategories: 'category_and_encrypted_message',
          recipient: 'HIV Care BD Authorised Support Staff',
          consentVersion: 'anonymous-mailbox-v2',
        },
      });
      if (contactConsent) {
        await tx.consentRecord.create({
          data: {
            subjectRef: created.id,
            purpose: 'support_contact',
            dataCategories: 'optional_contact_preference',
            recipient: 'HIV Care BD Authorised Support Staff',
            consentVersion: 'support-contact-v1',
          },
        });
      }
      if (partnerId) {
        await tx.consentRecord.create({
          data: {
            subjectRef: created.id,
            purpose: 'named_referral',
            dataCategories: 'request_summary_for_named_partner',
            recipient: partnerName || partnerId,
            consentVersion: 'named-referral-v1',
          },
        });
      }
    });

    return { key, expiresAt };
  }

  @Post('tickets/status')
  async status(@Body('key') key: unknown) {
    const t = await this.ticket(key);
    return {
      category: t.category,
      status: t.status,
      reply: readPrivate(t.reply),
      followUpDueAt: t.followUpDueAt,
      expiresAt: t.expiresAt,
    };
  }

  @Post('tickets/withdraw')
  async withdraw(@Body('key') key: unknown) {
    const t = await this.ticket(key);
    await this.db.$transaction([
      this.db.consentRecord.updateMany({
        where: { subjectRef: t.id, withdrawnAt: null },
        data: { withdrawnAt: new Date() },
      }),
      this.db.ticket.deleteMany({ where: { id: t.id } }),
    ]);
    return { withdrawn: true };
  }

  // --- Isolated Opportunity Applications (Separate from Support Tickets) ---

  @Post('applications')
  @Throttle({ default: { limit: 8, ttl: 60000 } })
  async applyOpportunity(
    @Body() b: Record<string, unknown>,
    @Headers('idempotency-key') idempotencyHeader?: string,
  ) {
    if (typeof b.website === 'string' && b.website.trim() !== '') {
      throw new BadRequestException('Invalid submission');
    }
    if (b.consent !== true) throw new BadRequestException('Consent required');
    const opportunityId = field(b.opportunityId, 100);
    const opportunity = await this.db.entry.findFirst({
      where: {
        ...liveWhere(),
        id: opportunityId,
        kind: { in: [...OPPORTUNITY_KINDS] },
      },
      select: { id: true, deadline: true, providerName: true, en: true },
    });
    if (!opportunity) {
      throw new NotFoundException('Opportunity not found or unavailable');
    }
    if (opportunity.deadline && opportunity.deadline.getTime() <= Date.now()) {
      throw new BadRequestException('Application deadline has passed');
    }

    const rawIdempotency =
      idempotencyHeader ||
      (typeof b.idempotencyKey === 'string' ? b.idempotencyKey : '');
    const idempotencyKey = rawIdempotency.trim()
      ? hash('app:' + rawIdempotency.trim().slice(0, 128))
      : null;

    if (idempotencyKey) {
      const existing = await this.db.application.findUnique({
        where: { idempotencyKey },
        select: { id: true },
      });
      if (existing) {
        throw new ConflictException('Duplicate application already submitted');
      }
    }

    const applicantName = seal(field(b.applicantName, 120));
    const contactNote = b.contactNote ? seal(field(b.contactNote, 200)) : null;
    const statement = b.statement ? seal(field(b.statement, 1000)) : null;
    const memberId = b.memberKey ? (await this.member(b.memberKey)).id : null;

    const key = randomBytes(24).toString('base64url');
    const expiresAt = new Date(Date.now() + 90 * 86400000);

    await this.db.$transaction(async (tx) => {
      const created = await tx.application.create({
        data: {
          keyHash: hash(key),
          idempotencyKey,
          opportunityId: opportunity.id,
          memberId,
          applicantName,
          contactNote,
          statement,
          consentVersion: 'opportunity-application-v1',
          expiresAt,
        },
      });
      await tx.consentRecord.create({
        data: {
          subjectRef: created.id,
          purpose: 'opportunity_application',
          dataCategories: 'applicant_name_optional_contact_and_statement',
          recipient: opportunity.providerName || opportunity.en,
          consentVersion: 'opportunity-application-v1',
        },
      });
    });

    return { key, expiresAt };
  }

  @Post('applications/status')
  async applicationStatus(@Body('key') key: unknown) {
    const app = await this.application(key);
    return {
      status: app.status,
      opportunity: app.opportunity,
      reply: readPrivate(app.staffReply),
      expiresAt: app.expiresAt,
    };
  }

  @Post('applications/withdraw')
  async withdrawApplication(@Body('key') key: unknown) {
    const app = await this.application(key);
    await this.db.$transaction([
      this.db.consentRecord.updateMany({
        where: { subjectRef: app.id, withdrawnAt: null },
        data: { withdrawnAt: new Date() },
      }),
      this.db.application.deleteMany({ where: { id: app.id } }),
    ]);
    return { withdrawn: true };
  }

  // --- Staff Operations, Email/Password Login & Privacy-Preserving Reports ---

  @Post('staff/login')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  async staffLogin(@Body() b: Record<string, unknown>) {
    const email = normalizeEmail(b.email);
    const password = validPassword(b.password);

    const user = await this.db.staff.findUnique({ where: { email } });
    if (!user?.enabled || !verifyPassword(password, user.passwordHash)) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const sessionToken = randomBytes(32).toString('base64url');
    const now = new Date();
    const sessionExpiresAt = new Date(now.getTime() + 24 * 3600 * 1000);

    await this.db.$transaction([
      this.db.staff.update({
        where: { id: user.id },
        data: {
          sessionTokenHash: hash(sessionToken),
          sessionExpiresAt,
          lastLoginAt: now,
        },
      }),
      this.db.audit.create({
        data: {
          actor: user.id,
          action: 'staff_login',
          target: user.role,
        },
      }),
    ]);

    return {
      token: sessionToken,
      role: user.role,
      name: user.name,
      email: user.email,
    };
  }

  @Post('staff/reset-password')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async resetStaffPassword(@Body() b: Record<string, unknown>) {
    const email = normalizeEmail(b.email);
    const recoveryKey = field(b.recoveryKey, 200);
    const newPassword = validPassword(b.newPassword);

    const user = await this.db.staff.findUnique({ where: { email } });
    if (!user?.enabled || user.keyHash !== hash(recoveryKey)) {
      throw new UnauthorizedException('Invalid email or recovery key');
    }

    const rotatedKey = randomBytes(32).toString('base64url');
    await this.db.$transaction([
      this.db.staff.update({
        where: { id: user.id },
        data: {
          passwordHash: hashPassword(newPassword),
          keyHash: hash(rotatedKey),
          sessionTokenHash: null,
          sessionExpiresAt: null,
        },
      }),
      this.db.audit.create({
        data: {
          actor: user.id,
          action: 'staff_password_reset',
          target: user.id,
        },
      }),
    ]);

    return {
      ok: true,
      nextRecoveryKey: rotatedKey,
    };
  }

  @Post('staff/me/recovery-key')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  async rotateOwnRecoveryKey(
    @Headers('authorization') auth: string,
    @Body() b: Record<string, unknown>,
  ) {
    const u = await this.staff(auth, Object.values(Role));
    const currentPassword = validPassword(b.currentPassword);
    if (!verifyPassword(currentPassword, u.passwordHash)) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const nextKey = randomBytes(32).toString('base64url');
    await this.db.$transaction([
      this.db.staff.update({
        where: { id: u.id },
        data: { keyHash: hash(nextKey) },
      }),
      this.db.audit.create({
        data: {
          actor: u.id,
          action: 'rotate_recovery_key',
          target: u.id,
        },
      }),
    ]);

    return { ok: true, recoveryKey: nextKey };
  }

  @Post('staff/me/credentials')
  @Throttle({ default: { limit: 6, ttl: 60000 } })
  async updateOwnCredentials(
    @Headers('authorization') auth: string,
    @Body() b: Record<string, unknown>,
  ) {
    const u = await this.staff(auth, Object.values(Role));
    const currentPassword = validPassword(b.currentPassword);
    if (!verifyPassword(currentPassword, u.passwordHash)) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    const rawNewEmail = optionalField(b.newEmail, 160);
    const rawNewPassword =
      typeof b.newPassword === 'string' ? b.newPassword : '';

    if (!rawNewEmail && !rawNewPassword) {
      throw new BadRequestException(
        'Provide a new email or a new password to update',
      );
    }

    const updateData: Prisma.StaffUpdateInput = {};
    if (rawNewEmail) {
      const nextEmail = normalizeEmail(rawNewEmail);
      if (nextEmail !== u.email) {
        const exists = await this.db.staff.findUnique({
          where: { email: nextEmail },
          select: { id: true },
        });
        if (exists) {
          throw new ConflictException(
            'Another staff account already uses this email',
          );
        }
        updateData.email = nextEmail;
      }
    }

    if (rawNewPassword) {
      const validated = validPassword(rawNewPassword);
      updateData.passwordHash = hashPassword(validated);
    }

    if (Object.keys(updateData).length === 0) {
      throw new BadRequestException(
        'Enter a different email address or a new password to update',
      );
    }

    const updated = await this.db.$transaction(async (tx) => {
      const saved = await tx.staff.update({
        where: { id: u.id },
        data: updateData,
        select: { id: true, name: true, email: true, role: true },
      });
      await tx.audit.create({
        data: {
          actor: u.id,
          action: 'update_own_credentials',
          target: u.id,
          metadata: JSON.stringify({
            emailChanged: Boolean(updateData.email),
            passwordChanged: Boolean(updateData.passwordHash),
          }),
        },
      });
      return saved;
    });

    return { ok: true, ...updated };
  }

  @Post('staff/users')
  async createStaffUser(
    @Headers('authorization') auth: string,
    @Body() b: Record<string, unknown>,
  ) {
    const admin = await this.staff(auth, [Role.ADMIN]);
    const name = field(b.name, 100);
    const email = normalizeEmail(b.email);
    const password = validPassword(b.password);
    const role = pick(b.role, Object.values(Role));

    const existing = await this.db.staff.findUnique({
      where: { email },
      select: { id: true },
    });
    if (existing) {
      throw new ConflictException(
        'A staff account with this email already exists',
      );
    }

    const key = randomBytes(32).toString('base64url');
    const created = await this.db.$transaction(async (tx) => {
      const s = await tx.staff.create({
        data: {
          name,
          email,
          passwordHash: hashPassword(password),
          role,
          keyHash: hash(key),
        },
      });
      await tx.audit.create({
        data: {
          actor: admin.id,
          action: 'create_staff',
          target: s.id,
          metadata: JSON.stringify({ role }),
        },
      });
      return s;
    });

    return {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
    };
  }

  @Post('staff/members/:id/update')
  async adminUpdateMember(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body() b: Record<string, unknown>,
  ) {
    const admin = await this.staff(auth, [Role.ADMIN]);
    const member = await this.db.member.findUnique({ where: { id } });
    if (!member) throw new NotFoundException();

    const updateData: Prisma.MemberUpdateInput = {};
    const nextName = optionalField(b.displayName, 60);
    if (nextName) updateData.displayName = nextName;

    const rawEmail = optionalField(b.email, 160);
    if (rawEmail) {
      const nextEmail = normalizeEmail(rawEmail);
      if (nextEmail !== member.email) {
        const exists = await this.db.member.findUnique({
          where: { email: nextEmail },
          select: { id: true },
        });
        if (exists) {
          throw new ConflictException('Another user already uses this email');
        }
        updateData.email = nextEmail;
      }
    }

    if (typeof b.password === 'string' && b.password.length > 0) {
      updateData.passwordHash = hashPassword(validPassword(b.password));
    }

    await this.db.$transaction([
      this.db.member.update({ where: { id }, data: updateData }),
      this.db.audit.create({
        data: {
          actor: admin.id,
          action: 'admin_update_user',
          target: id,
        },
      }),
    ]);
    return { ok: true };
  }

  @Post('staff/members/:id/block')
  async adminBlockMember(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body() b: Record<string, unknown>,
  ) {
    const admin = await this.staff(auth, [Role.ADMIN]);
    if (typeof b.blocked !== 'boolean') {
      throw new BadRequestException('blocked boolean required');
    }
    const member = await this.db.member.findUnique({ where: { id } });
    if (!member) throw new NotFoundException();
    const reason = optionalField(b.reason, 200);

    await this.db.$transaction([
      this.db.member.update({
        where: { id },
        data: {
          blocked: b.blocked,
          blockedReason: b.blocked ? reason : '',
          ...(b.blocked
            ? { sessionTokenHash: null, sessionExpiresAt: null }
            : {}),
        },
      }),
      this.db.audit.create({
        data: {
          actor: admin.id,
          action: b.blocked ? 'block_user' : 'unblock_user',
          target: id,
          metadata: reason ? JSON.stringify({ reason }) : null,
        },
      }),
    ]);
    return { ok: true, blocked: b.blocked };
  }

  @Post('staff/members/:id/delete')
  async adminDeleteMember(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
  ) {
    const admin = await this.staff(auth, [Role.ADMIN]);
    const member = await this.db.member.findUnique({ where: { id } });
    if (!member) throw new NotFoundException();
    await this.db.$transaction([
      this.db.consentRecord.updateMany({
        where: { subjectRef: member.id, withdrawnAt: null },
        data: { withdrawnAt: new Date() },
      }),
      this.db.member.deleteMany({ where: { id: member.id } }),
      this.db.audit.create({
        data: {
          actor: admin.id,
          action: 'delete_registered_user',
          target: member.id,
        },
      }),
    ]);
    return { ok: true };
  }

  @Get('staff/reports')
  async reports(
    @Headers('authorization') auth: string,
    @Query('period') period?: string,
  ) {
    const u = await this.staff(auth, [Role.COORDINATOR, Role.ADMIN]);
    const now = new Date();
    let since: Date | undefined;
    const selectedPeriod =
      period === 'monthly' || period === 'quarterly' || period === 'annual'
        ? period
        : 'all';
    if (selectedPeriod === 'monthly') {
      since = new Date(now.getTime() - 30 * 86400000);
    } else if (selectedPeriod === 'quarterly') {
      since = new Date(now.getTime() - 90 * 86400000);
    } else if (selectedPeriod === 'annual') {
      since = new Date(now.getTime() - 365 * 86400000);
    }

    const ticketWhere: Prisma.TicketWhereInput = {
      expiresAt: { gt: now },
      ...(since ? { createdAt: { gte: since } } : {}),
    };

    const [byStatus, byCategory, publishedEntries, activeApplications] =
      await Promise.all([
        this.db.ticket.groupBy({
          by: ['status'],
          _count: { _all: true },
          where: ticketWhere,
        }),
        this.db.ticket.groupBy({
          by: ['category'],
          _count: { _all: true },
          where: ticketWhere,
        }),
        this.db.entry.count({ where: liveWhere() }),
        this.db.application.count({ where: { expiresAt: { gt: now } } }),
      ]);

    await this.db.audit.create({
      data: {
        actor: u.id,
        action: 'view_reports',
        target: selectedPeriod,
      },
    });

    return {
      period: selectedPeriod,
      suppressionThreshold: 5,
      generatedAt: now.toISOString(),
      publishedEntries,
      activeApplications: activeApplications >= 5 ? activeApplications : null,
      ticketsByStatus: applySmallCohortSuppression(
        byStatus.map((x) => ({ label: x.status, count: x._count._all })),
      ),
      ticketsByCategory: applySmallCohortSuppression(
        byCategory.map((x) => ({ label: x.category, count: x._count._all })),
      ),
    };
  }

  @Get('staff')
  async desk(@Headers('authorization') auth: string) {
    const u = await this.staff(auth, Object.values(Role));

    if (u.role === Role.COORDINATOR) {
      const [tickets, workers] = await Promise.all([
        this.db.ticket.findMany({
          where: {
            expiresAt: { gt: new Date() },
            OR: [{ assignedTo: null }, { assignedTo: u.id }],
          },
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            category: true,
            preferredLanguage: true,
            status: true,
            assignedTo: true,
            followUpDueAt: true,
            createdAt: true,
          },
        }),
        this.db.staff.findMany({
          where: {
            role: { in: [Role.WORKER, Role.COORDINATOR] },
            enabled: true,
          },
          select: { id: true, name: true, role: true },
        }),
      ]);
      await this.db.audit.create({
        data: { actor: u.id, action: 'view_queue', target: 'support' },
      });
      return { role: u.role, name: u.name, tickets, workers };
    }

    if (u.role === Role.WORKER) {
      const tickets = await this.db.ticket.findMany({
        where: {
          expiresAt: { gt: new Date() },
          assignedTo: u.id,
        },
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          category: true,
          preferredLanguage: true,
          status: true,
          assignedTo: true,
          followUpDueAt: true,
          createdAt: true,
        },
      });
      await this.db.audit.create({
        data: { actor: u.id, action: 'view_assigned_cases', target: 'support' },
      });
      return { role: u.role, name: u.name, tickets };
    }

    if (u.role === Role.OPPORTUNITY_STAFF) {
      const [entries, applications] = await Promise.all([
        this.db.entry.findMany({
          where: { kind: { in: [...OPPORTUNITY_KINDS] } },
          orderBy: { createdAt: 'desc' },
        }),
        this.db.application.findMany({
          where: { expiresAt: { gt: new Date() } },
          orderBy: { createdAt: 'desc' },
          include: {
            opportunity: {
              select: { id: true, bn: true, en: true, kind: true },
            },
          },
        }),
      ]);
      await this.db.audit.create({
        data: {
          actor: u.id,
          action: 'view_opportunities',
          target: 'applications',
        },
      });
      return {
        role: u.role,
        name: u.name,
        entries,
        applications: applications.map((a) => ({
          id: a.id,
          status: a.status,
          opportunity: a.opportunity,
          applicantName: readPrivate(a.applicantName),
          contactNote: readPrivate(a.contactNote),
          statement: readPrivate(a.statement),
          staffReply: readPrivate(a.staffReply),
          createdAt: a.createdAt,
        })),
      };
    }

    if (u.role === Role.ADMIN) {
      const now = new Date();
      const todayStr = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Dhaka',
      }).format(now);
      const sevenDaysAgo = new Date(now.getTime() - 7 * 86400000);
      const [
        staffUsers,
        members,
        audits,
        entries,
        supportTickets,
        chatLeads,
        activeApplications,
        visits,
      ] = await Promise.all([
        this.db.staff.findMany({
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            enabled: true,
            lastLoginAt: true,
            createdAt: true,
          },
        }),
        this.db.member.findMany({
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            displayName: true,
            email: true,
            blocked: true,
            blockedReason: true,
            consentVersion: true,
            lastLoginAt: true,
            createdAt: true,
            _count: {
              select: {
                tickets: true,
                applications: true,
              },
            },
          },
        }),
        this.db.audit.findMany({
          orderBy: { time: 'desc' },
          take: 100,
        }),
        this.db.entry.findMany({
          orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
        }),
        this.db.ticket.findMany({
          where: { expiresAt: { gt: now } },
          orderBy: { createdAt: 'desc' },
        }),
        this.db.chatLead.findMany({
          orderBy: { updatedAt: 'desc' },
          take: 200,
        }),
        this.db.application.count({ where: { expiresAt: { gt: now } } }),
        this.db.pageVisit.findMany({ orderBy: { day: 'desc' } }),
      ]);
      const publishedList = entries.filter(
        (e) =>
          e.published &&
          e.workflowStatus === WorkflowStatus.PUBLISHED &&
          (!e.reviewDue || e.reviewDue > now),
      );

      // Compute privacy-safe aggregate visit graphs & breakdowns
      const totalVisits = visits.reduce((acc, v) => acc + v.count, 0);
      const todayVisits = visits
        .filter((v) => v.day === todayStr)
        .reduce((acc, v) => acc + v.count, 0);
      const dayMap = new Map<string, number>();
      const routeMap = new Map<string, number>();
      let enVisits = 0;
      let bnVisits = 0;
      for (const v of visits) {
        dayMap.set(v.day, (dayMap.get(v.day) ?? 0) + v.count);
        routeMap.set(v.route, (routeMap.get(v.route) ?? 0) + v.count);
        if (v.lang === 'bn') bnVisits += v.count;
        else enVisits += v.count;
      }
      const visitsByDay: Array<{ day: string; count: number }> = [];
      for (let i = 13; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 86400000);
        const key = new Intl.DateTimeFormat('en-CA', {
          timeZone: 'Asia/Dhaka',
        }).format(d);
        visitsByDay.push({ day: key, count: dayMap.get(key) ?? 0 });
      }
      const topPages = Array.from(routeMap.entries())
        .map(([route, count]) => ({ route, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 8);

      const plhivCount = publishedList.filter(
        (e) => e.kind === Kind.SERVICE,
      ).length;
      const newsCount = publishedList.filter(
        (e) => e.kind === Kind.NEWS,
      ).length;
      const knowledgeCount = publishedList.filter((e) =>
        ([Kind.ARTICLE, Kind.RESOURCE, Kind.FAQ] as readonly Kind[]).includes(
          e.kind,
        ),
      ).length;
      const rightsCount = publishedList.filter(
        (e) => e.kind === Kind.RIGHTS,
      ).length;
      const oppCount = publishedList.filter((e) =>
        OPPORTUNITY_KINDS.includes(e.kind),
      ).length;

      const blockedUsersCount = members.filter((m) => m.blocked).length;
      const activeUsersCount = members.length - blockedUsersCount;
      const activeLast7Days = members.filter(
        (m) => m.lastLoginAt && m.lastLoginAt >= sevenDaysAgo,
      ).length;

      await this.db.audit.create({
        data: {
          actor: u.id,
          action: 'view_admin_overview',
          target: 'platform',
        },
      });
      return {
        role: u.role,
        name: u.name,
        email: u.email,
        staffUsers,
        registeredUsers: members.map((m) => ({
          id: m.id,
          displayName: m.displayName || 'Anonymous User',
          email: m.email || '— (Key-only)',
          blocked: m.blocked,
          blockedReason: m.blockedReason,
          consentVersion: m.consentVersion,
          ticketCount: m._count.tickets,
          applicationCount: m._count.applications,
          lastLoginAt: m.lastLoginAt,
          createdAt: m.createdAt,
        })),
        entries,
        tickets: supportTickets.map((tk) => ({
          id: tk.id,
          category: tk.category,
          preferredLanguage: tk.preferredLanguage,
          status: tk.status,
          assignedTo: tk.assignedTo,
          contactConsent: tk.contactConsent,
          message: readPrivate(tk.privateMessage),
          reply: readPrivate(tk.reply),
          note: readPrivate(tk.privateNote),
          referralOutcome: readPrivate(tk.referralOutcome),
          followUpDueAt: tk.followUpDueAt,
          createdAt: tk.createdAt,
          expiresAt: tk.expiresAt,
        })),
        chatLeads: chatLeads.map((cl) => ({
          id: cl.id,
          sessionId: cl.sessionId,
          language: cl.language,
          userMessage: readPrivate(cl.userMessage) ?? '',
          botReply: readPrivate(cl.botReply) ?? '',
          extractedName: cl.extractedName
            ? (readPrivate(cl.extractedName) ?? '')
            : '',
          extractedPhone: cl.extractedPhone
            ? (readPrivate(cl.extractedPhone) ?? '')
            : '',
          extractedEmail: cl.extractedEmail
            ? (readPrivate(cl.extractedEmail) ?? '')
            : '',
          status: cl.status,
          adminNote: cl.adminNote,
          createdAt: cl.createdAt,
          updatedAt: cl.updatedAt,
        })),
        audits,
        publishedEntries: publishedList.length,
        stats: {
          totalEntries: entries.length,
          publishedEntries: publishedList.length,
          plhivCentres: plhivCount,
          newsPosts: newsCount,
          knowledgeEntries: knowledgeCount + rightsCount,
          opportunities: oppCount,
          activeStaff: staffUsers.filter((s) => s.enabled).length,
          activeTickets: supportTickets.length,
          chatLeadsCount: chatLeads.length,
          activeApplications:
            activeApplications >= 5 ? activeApplications : null,
        },
        analytics: {
          totalVisits,
          todayVisits,
          visitsByDay,
          topPages,
          visitsByLang: { en: enVisits, bn: bnVisits },
          contentBreakdown: [
            { label: 'PLHIV Centres', count: plhivCount, color: '#b51228' },
            { label: 'News / Blog', count: newsCount, color: '#111111' },
            {
              label: 'Knowledge & Global',
              count: knowledgeCount,
              color: '#e04f64',
            },
            { label: 'Rights', count: rightsCount, color: '#5c5355' },
            { label: 'Opportunities', count: oppCount, color: '#a3999c' },
          ],
          userBreakdown: {
            active: activeUsersCount,
            blocked: blockedUsersCount,
            activeLast7Days,
          },
        },
      };
    }

    const entries = await this.db.entry.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return { role: u.role, name: u.name, entries };
  }

  @Post('staff/entries')
  async draft(
    @Headers('authorization') auth: string,
    @Body() b: Record<string, unknown>,
  ) {
    const u = await this.staff(auth, [
      Role.EDITOR,
      Role.OPPORTUNITY_STAFF,
      Role.ADMIN,
    ]);
    const url = field(b.url, 1500);
    if (!URL.canParse(url) || new URL(url).protocol !== 'https:') {
      throw new BadRequestException('HTTPS source required');
    }
    const kind = pick(b.kind, Object.values(Kind));
    if (
      u.role === Role.OPPORTUNITY_STAFF &&
      !OPPORTUNITY_KINDS.includes(kind)
    ) {
      throw new ForbiddenException(
        'Opportunity staff may only draft opportunities',
      );
    }

    const enTitle = field(b.en, 200);
    const requestedSlug = optionalField(b.slug, 80);
    const baseSlug = requestedSlug ? slugify(requestedSlug) : slugify(enTitle);
    const uniqueSlug = baseSlug + '-' + randomBytes(3).toString('hex');
    const publishImmediately =
      u.role === Role.ADMIN &&
      (b.publishNow === true ||
        b.publishNow === 'true' ||
        b.publishNow === 'on');

    const data = {
      slug: uniqueSlug,
      kind,
      category: optionalField(b.category, 80),
      bn: field(b.bn, 200),
      en: enTitle,
      summaryBn: optionalField(b.summaryBn, 500),
      summaryEn: optionalField(b.summaryEn, 500),
      bodyBn: field(b.bodyBn, 8000),
      bodyEn: field(b.bodyEn, 8000),
      url,
      imageUrl: sanitizeImageUrl(b.imageUrl),
      source: field(b.source, 160),
      sourceTitle: optionalField(b.sourceTitle, 200),
      sourcePublishedAt:
        optionalDate(b.sourcePublishedAt) ??
        (kind === Kind.NEWS ? new Date() : null),
      countryApplicability:
        optionalField(b.countryApplicability, 40) || 'bangladesh',
      division: kind === Kind.SERVICE ? optionalField(b.division, 80) : '',
      district: kind === Kind.SERVICE ? field(b.district, 80) : '',
      upazila: kind === Kind.SERVICE ? optionalField(b.upazila, 80) : '',
      address: kind === Kind.SERVICE ? optionalField(b.address, 300) : '',
      publicPhone:
        kind === Kind.SERVICE ? optionalField(b.publicPhone, 60) : '',
      publicEmail:
        kind === Kind.SERVICE ? optionalField(b.publicEmail, 120) : '',
      openingHours:
        kind === Kind.SERVICE ? optionalField(b.openingHours, 200) : '',
      eligibility:
        kind === Kind.SERVICE ? optionalField(b.eligibility, 300) : '',
      referralRules:
        kind === Kind.SERVICE ? optionalField(b.referralRules, 300) : '',
      languages:
        kind === Kind.SERVICE
          ? optionalField(b.languages, 80) || 'bn,en'
          : 'bn,en',
      accessibility:
        kind === Kind.SERVICE ? optionalField(b.accessibility, 200) : '',
      verificationEvidence:
        kind === Kind.SERVICE ? optionalField(b.verificationEvidence, 500) : '',
      providerName: OPPORTUNITY_KINDS.includes(kind)
        ? optionalField(b.providerName, 160)
        : '',
      deliveryMode: OPPORTUNITY_KINDS.includes(kind)
        ? optionalField(b.deliveryMode, 40)
        : '',
      schedule: OPPORTUNITY_KINDS.includes(kind)
        ? optionalField(b.schedule, 160)
        : '',
      costInfo: OPPORTUNITY_KINDS.includes(kind)
        ? optionalField(b.costInfo, 160)
        : '',
      deadline: OPPORTUNITY_KINDS.includes(kind)
        ? optionalDate(b.deadline)
        : null,
      workflowStatus: publishImmediately
        ? WorkflowStatus.PUBLISHED
        : WorkflowStatus.PENDING_REVIEW,
      published: publishImmediately,
      approvedBy: publishImmediately ? u.id : null,
      reviewerRole: publishImmediately ? 'Platform Admin' : null,
      reviewedAt: publishImmediately ? new Date() : null,
      reviewDue: publishImmediately
        ? new Date(Date.now() + 180 * 86400000)
        : null,
      createdBy: u.id,
    };

    const previous = b.previousId
      ? await this.db.entry.findUnique({
          where: { id: field(b.previousId, 100) },
        })
      : null;
    if (b.previousId && (!previous || previous.kind !== kind)) {
      throw new BadRequestException('Invalid previous version');
    }

    return this.db.$transaction(async (tx) => {
      const entry = await tx.entry.create({
        data: {
          ...data,
          previousId: previous?.id,
          version: previous ? previous.version + 1 : 1,
        },
      });
      await tx.audit.create({
        data: {
          actor: u.id,
          action: publishImmediately ? 'admin_publish_entry' : 'draft',
          target: entry.id,
          metadata: JSON.stringify({
            kind,
            version: entry.version,
            published: publishImmediately,
          }),
        },
      });
      return { id: entry.id, slug: entry.slug, published: entry.published };
    });
  }

  @Post('staff/entries/:id/update')
  async adminUpdateEntry(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body() b: Record<string, unknown>,
  ) {
    const admin = await this.staff(auth, [Role.ADMIN]);
    const existing = await this.db.entry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException();

    const url = field(b.url ?? existing.url, 1500);
    if (!URL.canParse(url) || new URL(url).protocol !== 'https:') {
      throw new BadRequestException('HTTPS source required');
    }

    const kind = b.kind ? pick(b.kind, Object.values(Kind)) : existing.kind;
    const nextPublished =
      typeof b.published === 'boolean'
        ? b.published
        : b.published === 'true' || b.published === 'on'
          ? true
          : b.published === 'false'
            ? false
            : existing.published;

    const updated = await this.db.$transaction(async (tx) => {
      const saved = await tx.entry.update({
        where: { id },
        data: {
          kind,
          category:
            b.category !== undefined
              ? optionalField(b.category, 80)
              : existing.category,
          bn: field(b.bn ?? existing.bn, 200),
          en: field(b.en ?? existing.en, 200),
          summaryBn:
            b.summaryBn !== undefined
              ? optionalField(b.summaryBn, 500)
              : existing.summaryBn,
          summaryEn:
            b.summaryEn !== undefined
              ? optionalField(b.summaryEn, 500)
              : existing.summaryEn,
          bodyBn: field(b.bodyBn ?? existing.bodyBn, 8000),
          bodyEn: field(b.bodyEn ?? existing.bodyEn, 8000),
          source: field(b.source ?? existing.source, 160),
          sourceTitle:
            b.sourceTitle !== undefined
              ? optionalField(b.sourceTitle, 200)
              : existing.sourceTitle,
          url,
          imageUrl:
            b.imageUrl !== undefined
              ? sanitizeImageUrl(b.imageUrl)
              : existing.imageUrl,
          countryApplicability:
            optionalField(b.countryApplicability, 40) ||
            existing.countryApplicability,
          division:
            b.division !== undefined
              ? optionalField(b.division, 80)
              : existing.division,
          district:
            b.district !== undefined
              ? optionalField(b.district, 80)
              : existing.district,
          upazila:
            b.upazila !== undefined
              ? optionalField(b.upazila, 80)
              : existing.upazila,
          address:
            b.address !== undefined
              ? optionalField(b.address, 300)
              : existing.address,
          publicPhone:
            b.publicPhone !== undefined
              ? optionalField(b.publicPhone, 60)
              : existing.publicPhone,
          publicEmail:
            b.publicEmail !== undefined
              ? optionalField(b.publicEmail, 120)
              : existing.publicEmail,
          openingHours:
            b.openingHours !== undefined
              ? optionalField(b.openingHours, 200)
              : existing.openingHours,
          eligibility:
            b.eligibility !== undefined
              ? optionalField(b.eligibility, 300)
              : existing.eligibility,
          providerName:
            b.providerName !== undefined
              ? optionalField(b.providerName, 160)
              : existing.providerName,
          deliveryMode:
            b.deliveryMode !== undefined
              ? optionalField(b.deliveryMode, 40)
              : existing.deliveryMode,
          schedule:
            b.schedule !== undefined
              ? optionalField(b.schedule, 160)
              : existing.schedule,
          costInfo:
            b.costInfo !== undefined
              ? optionalField(b.costInfo, 160)
              : existing.costInfo,
          temporarilyUnavailable:
            typeof b.temporarilyUnavailable === 'boolean'
              ? b.temporarilyUnavailable
              : existing.temporarilyUnavailable,
          published: nextPublished,
          workflowStatus: nextPublished
            ? WorkflowStatus.PUBLISHED
            : WorkflowStatus.DRAFT,
          version: existing.version + 1,
          approvedBy: nextPublished ? admin.id : existing.approvedBy,
          reviewedAt: nextPublished ? new Date() : existing.reviewedAt,
        },
      });
      await tx.audit.create({
        data: {
          actor: admin.id,
          action: 'admin_update_entry',
          target: id,
          metadata: JSON.stringify({
            kind,
            version: saved.version,
            published: nextPublished,
          }),
        },
      });
      return saved;
    });

    return { ok: true, id: updated.id, version: updated.version };
  }

  @Post('staff/entries/:id/delete')
  async deleteEntry(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
  ) {
    const admin = await this.staff(auth, [Role.ADMIN]);
    const existing = await this.db.entry.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException();
    await this.db.$transaction([
      this.db.entry.delete({ where: { id } }),
      this.db.audit.create({
        data: {
          actor: admin.id,
          action: 'admin_delete_entry',
          target: id,
          metadata: JSON.stringify({ kind: existing.kind, en: existing.en }),
        },
      }),
    ]);
    return { ok: true };
  }

  @Post('staff/entries/:id/review')
  async review(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body() b: Record<string, unknown>,
  ) {
    const u = await this.staff(auth, [
      Role.REVIEWER,
      Role.VERIFIER,
      Role.ADMIN,
    ]);
    const entry = await this.db.entry.findUnique({ where: { id } });
    if (!entry) throw new NotFoundException();
    if (
      u.role !== Role.ADMIN &&
      ((entry.kind === Kind.SERVICE) !== (u.role === Role.VERIFIER) ||
        entry.createdBy === u.id)
    ) {
      throw new ForbiddenException();
    }
    const publish = b.publish;
    if (typeof publish !== 'boolean') {
      throw new BadRequestException('publish boolean required');
    }
    const archive = b.archive === true;
    const temporarilyUnavailable =
      typeof b.temporarilyUnavailable === 'boolean'
        ? b.temporarilyUnavailable
        : entry.temporarilyUnavailable;
    const needsReverification = b.needsReverification === true;

    return this.db.$transaction(async (tx) => {
      if (publish && entry.previousId && !entry.published) {
        const replaced = await tx.entry.updateMany({
          where: { id: entry.previousId, published: true },
          data: {
            published: false,
            workflowStatus: WorkflowStatus.ARCHIVED,
          },
        });
        if (!replaced.count) {
          throw new BadRequestException(
            'Previous version is no longer current',
          );
        }
      }
      if (
        publish &&
        (await tx.entry.findFirst({
          where: { previousId: id, published: true },
        }))
      ) {
        throw new BadRequestException('A newer version is published');
      }

      const nextWorkflowStatus: WorkflowStatus = publish
        ? WorkflowStatus.PUBLISHED
        : archive
          ? WorkflowStatus.ARCHIVED
          : needsReverification
            ? WorkflowStatus.NEEDS_UPDATE
            : WorkflowStatus.DRAFT;

      await tx.entry.update({
        where: { id },
        data: {
          published: publish,
          workflowStatus: nextWorkflowStatus,
          temporarilyUnavailable,
          approvedBy: u.id,
          reviewerRole:
            u.role === Role.VERIFIER
              ? 'Directory verifier'
              : 'Medical / editorial reviewer',
          reviewedAt: new Date(),
          reviewDue: new Date(Date.now() + 180 * 86400000),
        },
      });
      await tx.audit.create({
        data: {
          actor: u.id,
          action: publish
            ? 'publish'
            : archive
              ? 'archive'
              : needsReverification
                ? 'flag_reverify'
                : 'unpublish',
          target: id,
          metadata: JSON.stringify({ workflowStatus: nextWorkflowStatus }),
        },
      });
      return { ok: true, workflowStatus: nextWorkflowStatus };
    });
  }

  @Post('staff/tickets/:id/assign')
  async assignTicket(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body('assigneeId') assigneeId: unknown,
  ) {
    const u = await this.staff(auth, [Role.COORDINATOR]);
    const targetStaffId = field(assigneeId, 100);
    const targetStaff = await this.db.staff.findFirst({
      where: {
        id: targetStaffId,
        enabled: true,
        role: { in: [Role.WORKER, Role.COORDINATOR] },
      },
      select: { id: true, role: true },
    });
    if (!targetStaff) {
      throw new BadRequestException('Valid enabled support worker required');
    }

    const updated = await this.db.$transaction(async (tx) => {
      const r = await tx.ticket.updateMany({
        where: {
          id,
          expiresAt: { gt: new Date() },
          OR: [{ assignedTo: null }, { assignedTo: u.id }],
        },
        data: {
          assignedTo: targetStaff.id,
          status: CaseState.ASSIGNED,
        },
      });
      if (r.count) {
        await tx.audit.create({
          data: {
            actor: u.id,
            action: 'assign_case',
            target: id,
            metadata: JSON.stringify({ assigneeId: targetStaff.id }),
          },
        });
      }
      return r.count;
    });
    if (!updated) throw new NotFoundException();
    return { ok: true, assignedTo: targetStaff.id };
  }

  @Post('staff/tickets/:id/claim')
  async claim(@Headers('authorization') auth: string, @Param('id') id: string) {
    const u = await this.staff(auth, [
      Role.COORDINATOR,
      Role.WORKER,
      Role.ADMIN,
    ]);
    return this.db.$transaction(async (tx) => {
      let claimedNow = false;
      if (u.role === Role.COORDINATOR) {
        const updated = await tx.ticket.updateMany({
          where: { id, expiresAt: { gt: new Date() }, assignedTo: null },
          data: { assignedTo: u.id, status: CaseState.ASSIGNED },
        });
        claimedNow = updated.count > 0;
      }

      const item = await tx.ticket.findFirst({
        where:
          u.role === Role.ADMIN
            ? { id, expiresAt: { gt: new Date() } }
            : { id, expiresAt: { gt: new Date() }, assignedTo: u.id },
      });
      if (!item) throw new NotFoundException();

      await tx.audit.create({
        data: {
          actor: u.id,
          action: claimedNow ? 'claim_and_read' : 'read_case',
          target: id,
        },
      });
      const partner = item.partnerId
        ? await tx.entry.findUnique({
            where: { id: item.partnerId },
            select: { bn: true, en: true },
          })
        : null;
      return {
        status: item.status,
        message: readPrivate(item.privateMessage),
        reply: readPrivate(item.reply),
        note: readPrivate(item.privateNote),
        referralOutcome: readPrivate(item.referralOutcome),
        followUpDueAt: item.followUpDueAt,
        partner,
        partnerConsentAt: item.partnerConsentAt,
      };
    });
  }

  @Post('staff/tickets/:id')
  async respond(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body() b: Record<string, unknown>,
  ) {
    const u = await this.staff(auth, [
      Role.COORDINATOR,
      Role.WORKER,
      Role.ADMIN,
    ]);
    const status = pick(b.status, [
      CaseState.NEW,
      CaseState.REVIEWED,
      CaseState.ASSIGNED,
      CaseState.CONTACT_ATTEMPTED,
      CaseState.REFERRED,
      CaseState.FOLLOW_UP,
      CaseState.CLOSED,
      CaseState.REOPENED,
    ] as const);
    const replyText = optionalField(b.reply, 1000);
    if (u.role !== Role.ADMIN && !replyText) {
      throw new BadRequestException('Reply message required');
    }
    const followUpDueAt = optionalDate(b.followUpDueAt);

    const whereClause: Prisma.TicketWhereInput =
      u.role === Role.ADMIN
        ? { id, expiresAt: { gt: new Date() } }
        : u.role === Role.COORDINATOR
          ? {
              id,
              expiresAt: { gt: new Date() },
              OR: [{ assignedTo: null }, { assignedTo: u.id }],
            }
          : {
              id,
              expiresAt: { gt: new Date() },
              assignedTo: u.id,
            };

    const changed = await this.db.$transaction(async (tx) => {
      const r = await tx.ticket.updateMany({
        where: whereClause,
        data: {
          assignedTo: u.id,
          status,
          ...(replyText ? { reply: seal(replyText) } : {}),
          ...(b.note ? { privateNote: seal(field(b.note, 1000)) } : {}),
          ...(b.referralOutcome
            ? { referralOutcome: seal(field(b.referralOutcome, 500)) }
            : {}),
          ...(followUpDueAt !== null ? { followUpDueAt } : {}),
        },
      });
      if (r.count) {
        await tx.audit.create({
          data: {
            actor: u.id,
            action: 'case_update',
            target: id,
            metadata: JSON.stringify({ status }),
          },
        });
      }
      return r.count;
    });
    if (!changed) throw new NotFoundException();
    return { ok: true };
  }

  @Post('staff/tickets/:id/delete')
  async adminDeleteTicket(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
  ) {
    const admin = await this.staff(auth, [Role.ADMIN]);
    const existing = await this.db.ticket.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException();
    await this.db.$transaction([
      this.db.ticket.delete({ where: { id } }),
      this.db.audit.create({
        data: {
          actor: admin.id,
          action: 'admin_delete_ticket',
          target: id,
        },
      }),
    ]);
    return { ok: true };
  }

  @Post('staff/chat-leads/:id')
  async updateChatLead(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body() b: Record<string, unknown>,
  ) {
    const admin = await this.staff(auth, [Role.ADMIN]);
    const existing = await this.db.chatLead.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException();
    const status = pick(b.status, [
      'NEW',
      'REVIEWED',
      'CONTACTED',
      'CLOSED',
    ] as const);
    const adminNote = optionalField(b.adminNote, 500);
    await this.db.$transaction([
      this.db.chatLead.update({
        where: { id },
        data: { status, adminNote },
      }),
      this.db.audit.create({
        data: {
          actor: admin.id,
          action: 'update_chat_lead',
          target: id,
          metadata: JSON.stringify({ status }),
        },
      }),
    ]);
    return { ok: true };
  }

  @Post('staff/chat-leads/:id/delete')
  async deleteChatLead(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
  ) {
    const admin = await this.staff(auth, [Role.ADMIN]);
    const existing = await this.db.chatLead.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException();
    await this.db.$transaction([
      this.db.chatLead.delete({ where: { id } }),
      this.db.audit.create({
        data: {
          actor: admin.id,
          action: 'delete_chat_lead',
          target: id,
        },
      }),
    ]);
    return { ok: true };
  }

  @Post('staff/applications/:id/review')
  async reviewApplication(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body() b: Record<string, unknown>,
  ) {
    const u = await this.staff(auth, [Role.OPPORTUNITY_STAFF]);
    const status = pick(b.status, [
      ApplicationState.UNDER_REVIEW,
      ApplicationState.SHORTLISTED,
      ApplicationState.ACCEPTED,
      ApplicationState.REJECTED,
    ] as const);
    const staffReply = b.reply ? seal(field(b.reply, 1000)) : undefined;

    const updated = await this.db.$transaction(async (tx) => {
      const r = await tx.application.updateMany({
        where: { id, expiresAt: { gt: new Date() } },
        data: {
          status,
          reviewedBy: u.id,
          ...(staffReply ? { staffReply } : {}),
        },
      });
      if (r.count) {
        await tx.audit.create({
          data: {
            actor: u.id,
            action: 'application_update',
            target: id,
            metadata: JSON.stringify({ status }),
          },
        });
      }
      return r.count;
    });
    if (!updated) throw new NotFoundException();
    return { ok: true };
  }

  @Post('staff/users/:id/toggle')
  async toggleStaff(
    @Headers('authorization') auth: string,
    @Param('id') id: string,
    @Body('enabled') enabled: unknown,
  ) {
    const u = await this.staff(auth, [Role.ADMIN]);
    if (typeof enabled !== 'boolean') {
      throw new BadRequestException('enabled boolean required');
    }
    if (u.id === id && !enabled) {
      throw new BadRequestException('Cannot disable your own admin account');
    }
    const target = await this.db.staff.findUnique({ where: { id } });
    if (!target) throw new NotFoundException();
    await this.db.$transaction([
      this.db.staff.update({ where: { id }, data: { enabled } }),
      this.db.audit.create({
        data: {
          actor: u.id,
          action: enabled ? 'enable_staff' : 'disable_staff',
          target: id,
          metadata: JSON.stringify({ role: target.role }),
        },
      }),
    ]);
    return { ok: true, enabled };
  }
}
