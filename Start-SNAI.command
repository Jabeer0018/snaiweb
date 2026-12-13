#!/bin/zsh
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null; then
  echo "Install Node.js 22 or 24 first. Then run this launcher again."
  read -r "?Press Return to close."
  exit 1
fi
node preview.mjs
