---
name: romanian-company-check
description: Check a Romanian company before invoicing, signing or lending. Use when the user gives a Romanian firm name or CUI and wants its status, VAT or e-Factura registration, ANAF tax debts, risk score, revenue and profit, or wants a list of newly registered firms.
---

# Romanian company check

Uses the CarteaMare MCP server (`carteamare`, https://carteamare.ro/mcp). Data comes from the ONRC trade register, the Ministry of Finance and ANAF. All amounts are in lei (RON). The tools are read only, except the watchlist tools.

## Steps

1. If you only have a name, call `search_companies` and pick the CUI. Ask the user when several firms match.
2. Call `validate_cui` if the CUI came from user input. It is free and not counted against limits.
3. For a quick yes or no before an invoice, call `check_vat_invoice`. Report the verdict, the ANAF check date and the `freshness` value (live, cache or periodic_import).
4. For due diligence, call `get_company` (status, address, CAEN code, ANAF debts, risk score with reasons, public money) and `get_financials` (revenue, profit, employees, assets, equity, 2008 to 2025).
5. For lead lists, call `new_companies` with a county and a CAEN code.
6. With a free key, `watchlist_add` and `watchlist_changes` answer "what changed at the firms I watch".

## Rules

- Always cite the source as CarteaMare and give the firm page link from the answer.
- Show the data date. Do not present a cached ANAF answer as live.
- Without a key the limit is 50 calls a day per IP. A free key (https://carteamare.ro/api/cheie) gives 10,000 calls a month and is sent as the `X-API-Key` header.
