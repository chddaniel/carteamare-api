#!/usr/bin/env bash
# Runs every example once against the live API. About 17 counted calls per run.
# Uses CARTEAMARE_API_KEY if set; otherwise the keyless allowance (50 a day, 10 a minute),
# so it pauses between steps to stay under 10 a minute.
# Skips a language whose runtime is missing, unless STRICT=1 (CI).
set -uo pipefail
cd "$(dirname "$0")/.."
ROOT="$PWD"
PAUSE=$([ -n "${CARTEAMARE_API_KEY:-}" ] && echo 1 || echo 8)
FAILED=(); SKIPPED=()

run() {  # run <name> <runtime> <command...>
  local name="$1" bin="$2"; shift 2
  if ! command -v "$bin" >/dev/null 2>&1; then
    if [ "${STRICT:-0}" = 1 ]; then FAILED+=("$name (no $bin)"); else SKIPPED+=("$name"); fi
    return
  fi
  echo "::group::$name"
  if "$@"; then echo "OK $name"; else FAILED+=("$name"); fi
  echo "::endgroup::"
  sleep "$PAUSE"
}

run "text check"        python3 python3 scripts/check_text.py
run "mcp"               curl    bash scripts/smoke_mcp.sh
run "curl"              curl    bash examples/curl/examples.sh 14399840
run "node company"      node    node examples/node/company.mjs 14399840
run "node search"       node    node examples/node/search.mjs transilvania cluj
run "typescript client" node    bash -c 'v=$(node -p "process.versions.node.split(\".\")[0]"); if [ "$v" -ge 23 ]; then node examples/typescript/vat-check.ts RO5022670; else node --experimental-strip-types examples/typescript/vat-check.ts RO5022670; fi'
run "python stdlib"     python3 python3 examples/python/company.py 5022670
run "python requests"   python3 bash -c 'if ! python3 -c "import requests" 2>/dev/null; then python3 -m pip install -q requests 2>/dev/null || { [ "${STRICT:-0}" = 1 ] && exit 1; echo "skip: requests not installed"; exit 0; }; fi; python3 examples/python/financials_requests.py 1590082'
run "python client"     python3 python3 examples/python/client_example.py
run "php"               php     php examples/php/company.php 1590082
run "csharp"            dotnet  bash -c 'cd examples/csharp && dotnet run -- 14399840'
run "google sheets"     node    node scripts/gs_shim.mjs RO14399840
run "no-code fields"    python3 bash -c 'curl -sS -o /tmp/cm_company.json ${CARTEAMARE_API_KEY:+-H "X-API-Key: $CARTEAMARE_API_KEY"} https://carteamare.ro/api/v1/companies/14399840 && python3 -c "import json;json.load(open(\"/tmp/cm_company.json\"))[\"data\"]" && python3 scripts/check_paths.py /tmp/cm_company.json'
run "bulk csv"          python3 bash -c 'cd examples/bulk-csv && python3 bulk_check.py cuis.csv /tmp/cm_out.csv && python3 -c "import csv;r=list(csv.DictReader(open(\"/tmp/cm_out.csv\")));assert len(r)==5,r;assert all(x[\"name\"] for x in r[:4]),r;assert r[4][\"valid\"]==\"False\",r"'

echo
[ ${#SKIPPED[@]} -gt 0 ] && echo "Skipped (runtime missing): ${SKIPPED[*]}"
if [ ${#FAILED[@]} -gt 0 ]; then echo "FAILED: ${FAILED[*]}"; exit 1; fi
echo "All examples passed against the live API."
