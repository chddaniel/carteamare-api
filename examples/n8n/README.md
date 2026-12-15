# n8n

Workflow gata de importat: CUI, apel CarteaMare, câmpurile utile (denumire, stare, TVA, e-Factura, inactiv ANAF, adresă, scor de risc, link).

Ready to import workflow: CUI in, company fields out.

1. n8n: **Workflows > Import from File**, alege [`carteamare-cui-check.json`](carteamare-cui-check.json).
2. Cheia: setează variabila de mediu `CARTEAMARE_API_KEY` pe serverul n8n, sau înlocuiește expresia din headerul `X-API-Key` cu o credențială **Header Auth** (Name `X-API-Key`). Fără cheie merge pentru test (50 de cereri pe zi). / Key: set the `CARTEAMARE_API_KEY` env var on your n8n server, or replace the header with a **Header Auth** credential. Works keyless for tests.
3. Schimbă CUI-ul în nodul **CUI** sau leagă-l de un trigger (formular, Google Sheets, webhook, CRM). / Replace the **CUI** node with your trigger.

Monitorizare: un **Schedule Trigger** zilnic + `GET https://carteamare.ro/api/v1/watchlist/events?after={{ultimul id}}` îți dă schimbările (TVA, e-Factura, inactiv, radiere, datorii) la firmele urmărite. / Monitoring: a daily Schedule Trigger on `/watchlist/events` gives you changes at the companies you watch.
