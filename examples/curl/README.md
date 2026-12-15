# curl

```bash
# Firmă după CUI, fără cheie / Company by CUI, no key
curl https://carteamare.ro/api/v1/companies/14399840

# Cu cheie / With a key
curl -H "X-API-Key: $CARTEAMARE_API_KEY" https://carteamare.ro/api/v1/companies/RO14399840

# Bilanțuri 2008-2025 / Financial statements
curl https://carteamare.ro/api/v1/companies/14399840/financials

# Căutare după nume / Search by name
curl "https://carteamare.ro/api/v1/search?q=transilvania&county=cluj&status=active&limit=5"

# Firme noi în ultimele 30 de zile / New companies, last 30 days
curl "https://carteamare.ro/api/v1/companies/new?days=30&county=cluj&caen=62&limit=20"

# Validare CUI, gratuit, nu consumă / CUI validation, free, not counted
curl https://carteamare.ro/api/v1/validate/RO14399840

# Consumul cheii / Your key's usage
curl -H "X-API-Key: $CARTEAMARE_API_KEY" https://carteamare.ro/api/v1/usage
```

Only TVA status with `jq`:

```bash
curl -s https://carteamare.ro/api/v1/companies/14399840 \
  | jq '{name: .data.name, vat: .data.tax.vat.active, e_factura: .data.tax.e_invoice.active, inactive: .data.tax.anaf_inactive.active}'
```

Script: [`examples.sh`](examples.sh) `[CUI]`.
