# HIV Care BD — Operations & Runbook

## 1. Local Development on Mac (No Docker Required)

1. Ensure PostgreSQL is running locally (`pg_isready -h 127.0.0.1 -p 5432`).
2. Use Node 24 (`v24.16.0`) and `npm`.
3. Provide `DATABASE_URL` and a 32-byte hex `CASE_ENCRYPTION_KEY` in `apps/api/.env` (see `apps/api/.env.example` — never commit `.env`).
4. Run migrations and seed official source links:
   ```bash
   cd apps/api
   npx prisma generate
   npx prisma migrate deploy
   node scripts/seed.cjs
   npm run build
   ```
5. Build the Next.js frontend:
   ```bash
   cd apps/web
   npm run build
   ```
6. Start both services in two terminals:
   - Terminal 1 (API on `127.0.0.1:3001`): `cd apps/api && npm run start:dev` (or `node dist/main.js` for production build)
   - Terminal 2 (Web on `127.0.0.1:3000`): `cd apps/web && npm run dev` (or `npm run start -- -H 127.0.0.1 -p 3000`)
7. Open:
   - English (default): `http://localhost:3000`
   - Bangla: `http://localhost:3000/bn`
   - Staff Operations Portal: `http://localhost:3000/staff`
   - API Health: `http://127.0.0.1:3001/v1/health`

## 2. Staff Provisioning & Revocation (7 SRS Roles)

Provision real staff members on the server (never store keys in Git or chat):
```bash
cd apps/api
node scripts/staff.cjs <ROLE> "Full Name"
```
Supported roles: `EDITOR`, `REVIEWER`, `VERIFIER`, `COORDINATOR`, `WORKER`, `OPPORTUNITY_STAFF`, `ADMIN`.
- Issuing an enabled `COORDINATOR` key automatically opens support intake.
- Set `SUPPORT_HOURS` in `apps/api/.env` to the real staffed schedule before opening intake.
- List or revoke staff keys: `node scripts/revoke-staff.cjs` (or toggle via `ADMIN` in `/staff`).

## 3. Automated Verification & Backup/Restore Drill

Run the isolated 12-part integration test suite + `pg_dump`/`pg_restore` drill (uses temporary `hivcare_check_*` and `hivcare_restore_*` databases and cleans them up automatically; never touches `hiv_care_bd`):
```bash
bash apps/api/scripts/run-full-verify.sh
```

## 4. Hostinger KVM 1 Production Deployment

1. Provision Linux, PostgreSQL (loopback `127.0.0.1:5432` only — NEVER open port 5432 publicly), Node 24, Caddy, DNS, and dedicated `hivcare` OS user.
2. Place source at `/srv/hiv-care-bd` and store production secrets in `/etc/hivcare/api.env` (`chmod 600`).
3. Install systemd services from `deploy/hivcare-api.service` and `deploy/hivcare-web.service`, and HTTPS reverse proxy from `deploy/Caddyfile` with `HIVCARE_DOMAIN` set.
4. Schedule daily encrypted off-host `pg_dump -Fc --no-owner --no-acl` backups, store the encryption key and `CASE_ENCRYPTION_KEY` in a separate recoverable secret store, and test `pg_restore` regularly.
5. Rollback plan: keep previous `apps/api/dist` and `apps/web/.next` release directories alongside pre-migration `pg_dump` snapshots before every deployment.

## 5. Governance & External Blockers Before Public Launch

- Confirm publication rights / replace watermarked Shutterstock asset (`images/hiv/hiv-awareness-community.jpeg`).
- Appoint qualified medical reviewers (`REVIEWER`), directory verifiers (`VERIFIER`), and real support staff (`COORDINATOR`/`WORKER`).
- Confirm Bangladesh legal/privacy review and AI team contract (`docs/ai-contract.md`) before enabling `AI_ENDPOINT` & `AI_SERVICE_KEY`.
