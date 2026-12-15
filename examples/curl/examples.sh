#!/usr/bin/env bash
# CarteaMare API with curl. Works without a key (50 calls a day per IP).
# With a free key (https://carteamare.ro/api/cheie): export CARTEAMARE_API_KEY=cm_...
set -euo pipefail

BASE="https://carteamare.ro/api/v1"
CUI="${1:-14399840}"
AUTH=()
if [ -n "${CARTEAMARE_API_KEY:-}" ]; then AUTH=(-H "X-API-Key: ${CARTEAMARE_API_KEY}"); fi

echo "# 1. Validate a CUI (free, not counted)"
curl -sS "$BASE/validate/RO$CUI"
echo; echo

echo "# 2. Company profile by CUI: identity, status, VAT, e-Factura, ANAF debts, risk score"
curl -sS "${AUTH[@]+"${AUTH[@]}"}" "$BASE/companies/$CUI"
echo; echo

echo "# 3. Search by name (brands work too)"
curl -sS "${AUTH[@]+"${AUTH[@]}"}" "$BASE/search?q=emag&limit=3"
echo
