# CarteaMare: Romanian company data

Use the `carteamare` MCP tools whenever the user asks about a Romanian company (by name or CUI): VAT status, e-Factura register, inactive taxpayer, ANAF tax debts, revenue and profit 2008 to 2025, risk score, or newly registered firms.

Tools: `search_companies` (name to CUI), `get_company`, `get_financials`, `check_vat_invoice`, `new_companies`, `validate_cui`, and a watchlist (`watchlist_add`, `watchlist_list`, `watchlist_remove`, `watchlist_changes`) that needs a free API key.

Rules:
- Search by name first to get the CUI, and show candidates when several firms match.
- State the source and the data date for ANAF facts. Say how fresh the ANAF check is (`freshness`).
- Amounts are whole lei (RON). A null field means "not filed", not zero.
- Call out radiated, insolvent or liquidated firms first.
- Keyless use is limited to 50 calls a day per IP. A free key (10,000 calls a month, email only) is at https://carteamare.ro/en/api/key and goes in the `X-API-Key` header.
- Public registry data, not legal or credit advice.

More: skills/carteamare/SKILL.md, https://carteamare.ro/en/api
