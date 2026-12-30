#!/usr/bin/env bash
set -e
echo ""
echo "Menyiapkan dan menjalankan PERSONA di http://localhost:3000 ..."
echo ""
if ! command -v node >/dev/null 2>&1; then
  echo "[ERROR] Node.js belum terpasang. Install Node.js 22 LTS dari https://nodejs.org terlebih dahulu."
  exit 1
fi
node scripts/start-local.mjs
