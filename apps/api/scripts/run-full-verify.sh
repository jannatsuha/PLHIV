#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
set -a
source .env
set +a

STAMP=$(date +%s)
TEST_DB="hivcare_check_${STAMP}"
RESTORE_DB="hivcare_restore_${STAMP}"
DUMP_FILE="/tmp/hivcare_backup_${STAMP}.dump"

BASE_PG=$(node -e 'const u=new URL(process.env.DATABASE_URL); console.log(`${u.protocol}//${u.username}:${u.password}@${u.host}`)')
PG_USER=$(node -e 'const u=new URL(process.env.DATABASE_URL); console.log(u.username)')
TEST_URL="${BASE_PG}/${TEST_DB}?schema=public"

cleanup() {
  if [ -n "${API_PID:-}" ]; then kill "$API_PID" 2>/dev/null || true; fi
  rm -f "$DUMP_FILE"
  psql -d postgres -c "DROP DATABASE IF EXISTS ${TEST_DB} WITH (FORCE);" >/dev/null 2>&1 || true
  psql -d postgres -c "DROP DATABASE IF EXISTS ${RESTORE_DB} WITH (FORCE);" >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo "1. Creating disposable test DB: ${TEST_DB} (owned by ${PG_USER})"
psql -d postgres -c "CREATE DATABASE ${TEST_DB} OWNER ${PG_USER};" >/dev/null

echo "2. Running migrations from scratch + seed on ${TEST_DB}"
DATABASE_URL="${TEST_URL}" npx prisma migrate deploy
DATABASE_URL="${TEST_URL}" node scripts/seed.cjs

echo "3. Starting isolated API on port 3099 against ${TEST_DB}"
DATABASE_URL="${TEST_URL}" PORT=3099 AI_ENDPOINT="" AI_SERVICE_KEY="" node dist/main.js >/tmp/hivcare_test_api.log 2>&1 &
API_PID=$!
for i in $(seq 1 25); do
  if curl -sf http://127.0.0.1:3099/v1/health >/dev/null; then break; fi
  sleep 0.4
done

echo "4. Running comprehensive 12-part integration test suite"
DATABASE_URL="${TEST_URL}" CHECK_API="http://127.0.0.1:3099/v1" node scripts/workflow-check.cjs

echo "5. Running pg_dump / pg_restore drill from real hiv_care_bd into ${RESTORE_DB}"
REAL_PG_NO_SCHEMA=$(node -e 'const u=new URL(process.env.DATABASE_URL); u.search=""; console.log(u.toString())')
pg_dump -Fc --no-owner --no-acl -d "${REAL_PG_NO_SCHEMA}" -f "${DUMP_FILE}"
psql -d postgres -c "CREATE DATABASE ${RESTORE_DB} OWNER ${PG_USER};" >/dev/null
pg_restore --no-owner --no-acl -d "${BASE_PG}/${RESTORE_DB}" "${DUMP_FILE}"
RESTORED_COUNT=$(psql -d "${BASE_PG}/${RESTORE_DB}" -tAc 'SELECT count(*) FROM hivcare."Entry" WHERE published = true;')
echo "Restored published Entry count: ${RESTORED_COUNT}"
test "${RESTORED_COUNT}" -ge 6

echo "ALL DATABASE, API, SECURITY, CONCURRENCY, AND BACKUP/RESTORE CHECKS PASSED!"
