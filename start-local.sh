#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "Drupal 11 is served by Laravel Herd (PHP 8.4) at http://schoolnext.test"
echo "Starting Next.js on http://localhost:3000 ..."
npm --prefix "$ROOT_DIR/next" run dev
