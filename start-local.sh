#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "Starting Drupal 11 on http://127.0.0.1:8888 ..."
(cd "$ROOT_DIR/web" && /opt/homebrew/opt/php@8.4/bin/php -d display_errors=0 -d error_reporting='E_ALL & ~E_DEPRECATED' -S 127.0.0.1:8888 .ht.router.php) &
DRUPAL_PID=$!

cleanup() {
  echo ""
  echo "Stopping local servers..."
  kill "$DRUPAL_PID" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

echo "Starting Next.js on http://localhost:3000 ..."
npm --prefix "$ROOT_DIR/next" run dev
