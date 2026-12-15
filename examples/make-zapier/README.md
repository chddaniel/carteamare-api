# Make, Zapier (and any no-code tool with an HTTP step)

API-ul e un simplu `GET` cu JSON, deci merge cu modulul HTTP din orice platformă. / The API is a plain JSON `GET`, so any HTTP step works.

| Setare / Setting | Valoare / Value |
|---|---|
| Method | `GET` |
| URL | `https://carteamare.ro/api/v1/companies/{{cui}}` |
| Header | `X-API-Key`: cheia ta gratuită / your free key ([carteamare.ro/api/cheie](https://carteamare.ro/api/cheie)) |
| Parse response | Yes (JSON) |

Câmpuri utile / Useful fields: `data.name`, `data.status.label`, `data.tax.vat.active`, `data.tax.e_invoice.active`, `data.tax.anaf_inactive.active`, `data.address.street`, `data.address.locality`, `data.address.county`, `data.registry_number`, `data.debts.total`, `data.risk.score`, `data.latest_financials.revenue`, `data.links.web`.

## Make

1. Add module **HTTP > Make a request**.
2. URL `https://carteamare.ro/api/v1/companies/` + the CUI from the previous module. Method `GET`.
3. Headers: `X-API-Key` = your key. **Parse response**: Yes.
4. Map `data.name`, `data.tax.vat.active` etc. in the next modules (Google Sheets, CRM, invoicing).

## Zapier

1. Action **Webhooks by Zapier > GET**.
2. URL `https://carteamare.ro/api/v1/companies/{{CUI}}`.
3. Headers: `X-API-Key` | your key.
4. The JSON comes back flattened: `Data Name`, `Data Tax Vat Active`, ...

Or **Code by Zapier (JavaScript)**:

```js
const res = await fetch(`https://carteamare.ro/api/v1/companies/${encodeURIComponent(inputData.cui)}`, {
  headers: { "X-API-Key": inputData.key }
});
const { data } = await res.json();
output = [{ name: data.name, vat: data.tax.vat.active, e_factura: data.tax.e_invoice.active, county: data.address.county }];
```

## Ideas / Idei

- New CRM lead or new invoice client: fill company name, address and VAT status from the CUI.
- Form with a CUI field: reject inactive or deregistered (radiată) companies before onboarding.
- Daily: `GET /watchlist/events?after=<last id>` and post VAT, e-Factura, insolvency or debt changes to Slack or email.
- Weekly lead list: `GET /companies/new?days=7&county=cluj&caen=62` into a Google Sheet.

Limits: 50 calls a day without a key (Make and Zapier share IP addresses, so use a key), 10,000 a month with a free key, 60 a minute.
