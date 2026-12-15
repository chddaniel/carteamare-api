# Contributing / Contribuții

Mulțumim! Exemplele noi (alt limbaj, alt instrument no-code, alt caz de folosire) sunt binevenite.

Thanks! New examples (another language, no-code tool or use case) are welcome.

## Rules

1. **Real endpoints and fields only**, as in the [OpenAPI spec](https://carteamare.ro/api/v1/openapi.json).
2. **No dependencies** when the language's standard library can do it. Small and readable beats clever.
3. **Never commit a key.** Read it from the `CARTEAMARE_API_KEY` environment variable; the examples must also work without one.
4. **Handle errors**: show `error.code` and `error.message`, respect `Retry-After` on `429`.
5. Each example folder has a short `README.md` (Romanian and English welcome).
6. Add your example to [`scripts/smoke.sh`](scripts/smoke.sh) with 1 or 2 calls, so CI runs it weekly. Keep the total under about 20 calls a run.
7. No em or en dashes in text (`python3 scripts/check_text.py` checks this).

## Run the tests

```bash
export CARTEAMARE_API_KEY=cm_...   # optional; free at https://carteamare.ro/api/cheie
bash scripts/smoke.sh
```

## Data problems

Wrong or missing data for a company is about the API, not these examples: write to contact@carteamare.ro or use the issue template "Data or API problem".
