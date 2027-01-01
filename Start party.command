#!/bin/bash
# Double-click on a Mac.
cd "$(dirname "$0")" || exit 1
# Finder does not load the shell profile, so add the usual places for Node.js.
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
if ! command -v node >/dev/null; then
  echo "LoCoMo Games needs Node.js. Install it from https://nodejs.org, then try again."
  exit 1
fi
exec node server.js
