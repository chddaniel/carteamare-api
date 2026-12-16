# n8n workflow templates

| File | What it does |
|---|---|
| [`template-1-company-check-by-cui.json`](template-1-company-check-by-cui.json) | Form with a CUI in; name, status, VAT, e-Factura, inactive flag, risk score and a verdict out |
| [`template-2-watchlist-alerts.json`](template-2-watchlist-alerts.json) | Every morning: one item per change (VAT, e-Factura, inactive status, debts) at the companies you watch |

1. n8n: **Workflows > Import from File**.
2. Create a **Header Auth** credential: Name `X-API-Key`, Value your free key from [carteamare.ro/api/cheie](https://carteamare.ro/api/cheie), and select it in the HTTP nodes. Template 1 works keyless for tests (50 calls a day); the watchlist needs a key.
3. Sticky notes in each workflow explain the setup.

A simpler starter workflow is in [`examples/n8n`](../examples/n8n).
