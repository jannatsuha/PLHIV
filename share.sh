#!/usr/bin/env bash
set -euo pipefail

if ! command -v cloudflared >/dev/null 2>&1; then
  echo "Error: cloudflared is not installed. Install with: brew install cloudflared"
  exit 1
fi

if ! curl -sf http://127.0.0.1:3001/v1/health >/dev/null; then
  echo "API (port 3001) is not running. Start it first:"
  echo "  cd ~/Desktop/hiv-care-bd/apps/api && npm run start:dev"
  exit 1
fi

if ! curl -sf http://127.0.0.1:3000 >/dev/null; then
  echo "Web app (port 3000) is not running. Start it first:"
  echo "  cd ~/Desktop/hiv-care-bd/apps/web && npm run dev"
  exit 1
fi

echo "Starting temporary HTTPS preview tunnel to http://127.0.0.1:3000 ..."
echo "NOTE: Use this link only for private demo/review. Do not collect real patient data over a temporary tunnel."
echo "Press Control + C anytime to stop sharing."
echo ""

exec cloudflared tunnel --url http://127.0.0.1:3000
