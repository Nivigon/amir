#!/bin/sh
# Stop-hook van Claude Code: voor Claude klaar is, kijkt hij of de documentatie met de code meeging.
# Veranderde de code op deze branch maar CLAUDE.md, README.md en notities/ niet, dan krijgt Claude
# een keer de opdracht om de notities bij te werken (exitcode 2). Een tweede keer laat hij hem door.
invoer=$(cat)
case "$invoer" in *'"stop_hook_active": true'*|*'"stop_hook_active":true'*) exit 0 ;; esac
cd "$(dirname "$0")/../.." || exit 0
exec python3 tools/docscheck.py --hook
