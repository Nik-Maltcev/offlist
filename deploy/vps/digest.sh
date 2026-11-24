#!/bin/sh
# Trigger the worker's internal digest endpoint on loopback. The secret is fed to
# curl through a stdin config so it never appears in the process arguments.
set -eu
: "${DIGEST_SECRET:?DIGEST_SECRET missing from app.env}"
printf 'header = "x-digest-secret: %s"\n' "$DIGEST_SECRET" \
  | /usr/bin/curl -sS --fail -X POST --max-time 280 \
    -w '\nHTTP %{http_code}\n' http://127.0.0.1:8787/api/internal/digest