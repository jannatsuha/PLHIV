# HIV Care BD — Pre-Launch Release Checklist (Hostinger KVM 1)

Use this checklist before opening the platform to the public on Hostinger KVM 1.

## 1. Completed Locally (Ready for Handover)
- [x] Bilingual Next.js web app (`apps/web`) with dedicated Bangla (`/`) & English (`/en`) routes for Home, Knowledge Centre (+ shareable `/knowledge/[slug]`), Services, Support, Rights, Skills & Employment, FAQ, About, Contact.
- [x] Red / White / Black accessible design system, three-dash mobile menu, optional pseudonymous Account Login/Register modal, task-preserving language switcher, `robots.txt`, dynamic `sitemap.xml`, canonical & `hreflang` alternates.
- [x] NestJS + Prisma + PostgreSQL backend (`apps/api`) with 7 SRS staff roles (`EDITOR`, `REVIEWER`, `VERIFIER`, `COORDINATOR`, `WORKER`, `OPPORTUNITY_STAFF`, `ADMIN`), 8-state support ticket lifecycle, isolated `Application` table, `ConsentRecord` audit trail, AES-256-GCM encryption at rest, honeypot & `Idempotency-Key`, small-cohort (`<5`) + complementary suppression reports, and scoped `GET /v1/ai/export`.
- [x] Documentation: `docs/requirements-matrix.md`, `docs/integration-register.md`, `docs/er-diagram.md`, `docs/openapi.yaml`, `docs/operations.md`, `docs/ai-contract.md`.

## 2. External & Governance Blockers (Owner / Partner Decisions Required Before Public Launch)
- [ ] **GitHub Repository**: Owner creates private repo and pushes when ready (intentionally NOT pushed yet).
- [ ] **Image License Confirmation**: Confirm commercial/public license for `images/hiv/hiv-awareness-community.jpeg` (visible Shutterstock credit `2704378007`) and `world-aids-day-red-ribbon.jpeg`, or replace with licensed/original assets.
- [ ] **Medical Reviewers & Editorial Calendar**: Appoint named qualified Bangladesh medical reviewer(s) and provision `REVIEWER` keys via `node scripts/staff.cjs REVIEWER "Name"`.
- [ ] **Verified Bangladesh Service Providers**: Confirm facilities directly with consent before publishing `SERVICE` records via `VERIFIER`.
- [ ] **Real Support Staffing & Operating Hours**: Provision `COORDINATOR` and `WORKER` keys, set `SUPPORT_HOURS` in `/etc/hivcare/api.env`, and document manual secure partner referral procedures.
- [ ] **AI Chatbot Service**: Sign API & privacy/no-training agreement with the separate AI team, verify Bangla/English clinical safety, then set `AI_ENDPOINT` and `AI_SERVICE_KEY`.
- [ ] **Legal / Privacy Review**: Obtain Bangladesh legal advice on data protection, consent text, retention (30-day tickets / 90-day applications), and cross-border AI processing.
- [ ] **Hostinger KVM 1 Deployment**: Configure domain DNS, Caddy HTTPS (`deploy/Caddyfile`), systemd units (`deploy/hivcare-*.service`), mode `0600` `/etc/hivcare/api.env`, encrypted off-host `pg_dump` backups, off-host restore test, and representative VPS load test.
