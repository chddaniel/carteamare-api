# Maintainer notes

## How the examples are tested

- `scripts/smoke.sh` runs every example once against `https://carteamare.ro/api/v1`: about 17 counted calls a run.
- CI (`.github/workflows/smoke.yml`) runs it every Monday 06:17 UTC, on manual dispatch, and on pushes that touch code.
- Uses the repo secret `CARTEAMARE_API_KEY` if present; otherwise the keyless allowance (50 a day, 10 a minute per IP), with 8 s pauses between steps.
- Google Sheets `Code.gs` runs in Node through `scripts/gs_shim.mjs` (stand-ins for UrlFetchApp, CacheService, PropertiesService).
- Excel Power Query, n8n and Make/Zapier cannot run in CI: `scripts/check_paths.py` checks that every JSON field they read exists in a live `/companies` answer, and the n8n file is checked to be valid JSON.
- `scripts/check_text.py` fails on em or en dashes and on anything shaped like a real key (`cm_` + 32 characters).

## Things learned while building

- The site firewall answers 403 to the default Python `urllib` User-Agent (`Python-urllib/3.x`). `requests`, curl, Node, Go and empty agents pass. The stdlib examples and the Python client send their own User-Agent.
- Banks file a different balance sheet template: `revenue` is `null` for them (e.g. CUI 5022670). Examples print `n/a`.
- The MCP server accepts the key as `X-API-Key`, `Authorization: Bearer` or `?key=` on the URL.
- Hosted platforms (Google Apps Script, Make, Zapier, Claude.ai, ChatGPT) share IP addresses, so the keyless allowance runs out quickly there; the READMEs tell users to use a key.

## Sample CUIs used

14399840 (Dante International, eMAG), 5022670 (Banca Transilvania), 361757 (BCR), 1590082 (OMV Petrom), 123 (invalid check digit).
