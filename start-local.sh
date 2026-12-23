#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "Drupal 11 is served by Laravel Herd (PHP 8.4) at http://schoolnext.test"
echo "Starting OIDC POC server (Windows AD & Login.gov) on http://127.0.0.1:8080 ..."
npm --prefix "$ROOT_DIR/oidc-poc" start &
OIDC_PID=$!

cleanup() {
  echo ""
  echo "Stopping local servers..."
  kill "$OIDC_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

echo "Starting Next.js on http://localhost:3000 ..."
npm --prefix "$ROOT_DIR/next" run dev
