#!/usr/bin/env bash
# MCP smoke test: initialize + tools/list against https://carteamare.ro/mcp. Not counted against data quotas.
set -euo pipefail
URL="${CARTEAMARE_MCP_URL:-https://carteamare.ro/mcp}"
H=(-H "Content-Type: application/json" -H "Accept: application/json, text/event-stream")
if [ -n "${CARTEAMARE_API_KEY:-}" ]; then H+=(-H "X-API-Key: ${CARTEAMARE_API_KEY}"); fi

init=$(curl -sS -X POST "$URL" "${H[@]}" \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"carteamare-api-smoke","version":"1"}}}')
echo "$init" | grep -q '"serverInfo"' || { echo "MCP initialize failed: $init"; exit 1; }

tools=$(curl -sS -X POST "$URL" "${H[@]}" -d '{"jsonrpc":"2.0","id":2,"method":"tools/list"}')
for t in search_companies get_company get_financials check_vat_invoice new_companies validate_cui watchlist_add watchlist_changes watchlist_list watchlist_remove; do
  echo "$tools" | grep -q "\"$t\"" || { echo "MCP tool missing: $t"; exit 1; }
done
echo "MCP ok: 10 tools"
