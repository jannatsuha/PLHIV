#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
STAGE_DIR="/tmp/hivcare-cpanel-stage"
OUT_ZIP="${ROOT_DIR}/hivcare-cpanel-upload.zip"

echo "1/4 Building NestJS API (apps/api)..."
cd "${ROOT_DIR}/apps/api"
npx prisma generate
npm run build

echo "2/4 Building clean Next.js production bundle (apps/web)..."
cd "${ROOT_DIR}/apps/web"
rm -rf .next
NEXT_PUBLIC_SITE_URL="${NEXT_PUBLIC_SITE_URL:-https://demo.tactsoftacademy.com}" npm run build

echo "3/4 Staging lightweight cPanel package (no node_modules, no .env, no build cache)..."
rm -rf "${STAGE_DIR}" "${OUT_ZIP}"
mkdir -p "${STAGE_DIR}/deploy" "${STAGE_DIR}/apps/api" "${STAGE_DIR}/apps/web"

cp "${ROOT_DIR}/server.cjs" "${STAGE_DIR}/"
cp "${ROOT_DIR}/package.json" "${STAGE_DIR}/"
cp "${ROOT_DIR}/deploy/cpanel-install.cjs" "${STAGE_DIR}/deploy/"

cp "${ROOT_DIR}/apps/api/package.json" "${ROOT_DIR}/apps/api/package-lock.json" "${STAGE_DIR}/apps/api/"
cp -R "${ROOT_DIR}/apps/api/dist" "${STAGE_DIR}/apps/api/dist"
cp -R "${ROOT_DIR}/apps/api/prisma" "${STAGE_DIR}/apps/api/prisma"
cp -R "${ROOT_DIR}/apps/api/scripts" "${STAGE_DIR}/apps/api/scripts"

cp "${ROOT_DIR}/apps/web/package.json" "${ROOT_DIR}/apps/web/package-lock.json" "${ROOT_DIR}/apps/web/next.config.mjs" "${STAGE_DIR}/apps/web/"
cp -R "${ROOT_DIR}/apps/web/public" "${STAGE_DIR}/apps/web/public"
cp -R "${ROOT_DIR}/apps/web/.next" "${STAGE_DIR}/apps/web/.next"
rm -rf "${STAGE_DIR}/apps/web/.next/cache" "${STAGE_DIR}/apps/web/.next/dev"

echo "4/4 Creating ${OUT_ZIP}..."
cd "${STAGE_DIR}"
zip -qr "${OUT_ZIP}" .
rm -rf "${STAGE_DIR}"

ls -lh "${OUT_ZIP}"
echo ""
echo "DONE! Upload ${OUT_ZIP} into your cPanel application root (e.g. demo.tactsoftacademy.com) via File Manager and Extract."
