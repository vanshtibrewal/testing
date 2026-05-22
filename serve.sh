#!/usr/bin/env bash
# Tiny static server for local dev / kiosk use.
# Open http://localhost:8080/?group=1 or ?group=2 in Chrome.
set -e
cd "$(dirname "$0")"
exec python3 -m http.server 8080
