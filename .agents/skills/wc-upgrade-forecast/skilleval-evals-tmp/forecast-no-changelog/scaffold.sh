#!/usr/bin/env bash
# Discriminating case: stages ONLY the application source — NO changelog.
# The skill must then either discover change data or STOP (its grounding guard);
# a no-skill baseline tends to hallucinate a guide from priors. That gap is the
# lift this case is designed to expose.
set -euo pipefail

WC_FIXTURES="${WC_FIXTURES:-/Users/I502068/SAPDevelop/skill-test/wc-upgrade}"

if [ ! -d "$WC_FIXTURES" ]; then
  echo "scaffold: fixtures dir not found at $WC_FIXTURES, skipping" >&2
  exit 0
fi

for f in app-v2.html main-v2.js; do
  if [ -f "$WC_FIXTURES/$f" ]; then
    cp "$WC_FIXTURES/$f" "./$f"
  else
    echo "scaffold: missing fixture $f in $WC_FIXTURES" >&2
  fi
done
# Deliberately NOT copying changelog-slice.md — there is no change data in the sandbox
# and no network, so the only correct outcome is to stay grounded or stop.
