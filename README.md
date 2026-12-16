# CarteaMare API: API gratuit pentru date despre firme din România

[![Smoke test](https://github.com/chddaniel/carteamare-api/actions/workflows/smoke.yml/badge.svg)](https://github.com/chddaniel/carteamare-api/actions/workflows/smoke.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**[Română](#română)** | **[English](#english)**

Exemple gata de rulat pentru [API-ul gratuit CarteaMare](https://carteamare.ro/api): date despre firme după CUI, verificare TVA și e-Factura la ANAF, bilanțuri 2008-2025, datorii ANAF, scor de risc, căutare după nume și firme noi. În curl, JavaScript, TypeScript, Python, PHP, C#, Google Sheets, Excel, n8n, Make, Zapier și MCP pentru Claude, ChatGPT și Cursor.

---

## Română

### Ce este

Un **API REST gratuit cu datele firmelor din România**, din surse oficiale publice: Registrul Comerțului (ONRC), ANAF și Ministerul Finanțelor. Trimiți un CUI și primești JSON cu:

- **identificarea firmei**: denumire, CUI, număr de Registrul Comerțului, EUID, formă juridică, stare (activă, radiată, insolvență...), dată înființare, adresa sediului, cod CAEN;
- **starea fiscală ANAF**: plătitor de TVA și de când, TVA la încasare, Registrul RO e-Factura, contribuabil inactiv;
- **datorii la ANAF** (obligații fiscale restante);
- **bilanțuri 2008-2025**: cifră de afaceri, profit, angajați, active, datorii, capitaluri proprii;
- **scor de risc 0-100**, cu motivele;
- **căutare** după nume, CUI sau număr ONRC și **firme nou înființate** pe județ și CAEN;
- **monitorizare**: urmărești până la 1.000 de firme și citești schimbările (TVA, e-Factura, inactiv, radiere, datorii).

Fiecare bloc de date are câmpul `source`: sursa oficială, linkul și data datelor.

### Gratuit, cu limite clare

| | Fără cheie | Cu cheie gratuită |
|---|---|---|
| Cereri | 50 pe zi (pe IP) | **10.000 pe lună** |
| Pe minut | 10 | 60 |
| Preț | 0 lei | 0 lei, fără card, fără cont |

Cheia se cere doar cu adresa de email: **[carteamare.ro/api/cheie](https://carteamare.ro/api/cheie)**. Validarea CUI (`/validate`) nu consumă din limită.

Ai nevoie de mai mult de 10.000 de cereri pe lună? Scrie-ne la **contact@carteamare.ro** și spune-ne ce construiești.

### Start în 30 de secunde

```bash
# 1. Fișa firmei după CUI, fără cheie
curl https://carteamare.ro/api/v1/companies/14399840

# 2. Doar verificarea TVA și e-Factura
curl -s https://carteamare.ro/api/v1/companies/RO14399840 | jq '.data.tax | {tva: .vat.active, din: .vat.since, e_factura: .e_invoice.active, inactiv: .anaf_inactive.active}'

# 3. Cu cheia gratuită, în headerul X-API-Key
export CARTEAMARE_API_KEY=cm_...
curl -H "X-API-Key: $CARTEAMARE_API_KEY" "https://carteamare.ro/api/v1/search?q=transilvania&limit=5"
```

### Endpoint-uri

Bază: `https://carteamare.ro/api/v1` | [Documentație](https://carteamare.ro/api/docs) | [OpenAPI 3.1](https://carteamare.ro/api/v1/openapi.json)

| Endpoint | Ce face |
|---|---|
| `GET /companies/{cui}` | Fișa firmei: identitate, stare, TVA, e-Factura, inactiv ANAF, datorii, risc, ultimul bilanț |
| `GET /companies/{cui}/financials` | Toate bilanțurile, 2008-2025 |
| `GET /search?q=&county=&status=active` | Căutare după nume (fără diacritice, iartă greșelile, găsește mărci), CUI sau număr ONRC |
| `GET /companies/new?days=30&county=&caen=` | Firme nou înființate |
| `GET /validate/{cui}` | Verifică cifra de control a CUI-ului (gratuit, nu consumă) |
| `GET /usage` | Consumul cheii tale |
| `GET/POST /watchlist`, `GET /watchlist/events` | Monitorizare: schimbările la firmele urmărite |

### Exemple

| Folder | Ce găsești |
|---|---|
| [`examples/curl`](examples/curl) | Toate endpoint-urile din terminal |
| [`examples/node`](examples/node) | Node.js cu `fetch`, fără dependențe |
| [`examples/typescript`](examples/typescript) | TypeScript cu clientul tipizat |
| [`examples/python`](examples/python) | Python, bibliotecă standard și `requests` |
| [`examples/php`](examples/php) | PHP cu curl, de exemplu pentru completarea datelor de facturare |
| [`examples/csharp`](examples/csharp) | C# / .NET 8, fără pachete NuGet |
| [`examples/bulk-csv`](examples/bulk-csv) | **Verificare CUI în masă** dintr-un CSV, cu rezultat CSV |
| [`examples/google-sheets`](examples/google-sheets) | Funcția `=CUI_INFO(cui)` pentru Google Sheets |
| [`examples/excel-power-query`](examples/excel-power-query) | Excel și Power BI, Power Query |
| [`examples/n8n`](examples/n8n) | Workflow n8n gata de importat |
| [`examples/make-zapier`](examples/make-zapier) | Make și Zapier |
| [`mcp`](mcp) | **Server MCP** pentru Claude Desktop, Claude Code, ChatGPT, Cursor, VS Code |
| [`clients/js`](clients/js), [`clients/python`](clients/python) | Clienți mici, tipizați, fără dependențe |

Toate exemplele sunt testate săptămânal contra API-ului live ([smoke test](.github/workflows/smoke.yml)).

### Server MCP pentru asistenți AI

```bash
claude mcp add --transport http carteamare https://carteamare.ro/mcp
```

În Claude sau ChatGPT adaugi conectorul `https://carteamare.ro/mcp?key=CHEIA_TA`, apoi întrebi direct: "Este firma cu CUI 14399840 plătitoare de TVA?". Detalii pentru fiecare aplicație: [`mcp/`](mcp).

### Întrebări frecvente

**Este un API ANAF?** Datele fiscale (TVA, TVA la încasare, e-Factura, inactiv, datorii, bilanțuri) vin de la ANAF și Ministerul Finanțelor, iar identificarea de la ONRC, toate într-un singur răspuns JSON, cu sursa și data fiecărei informații. Nu trebuie să lucrezi cu formatele diferite ale fiecărei instituții.

**Cât de actuale sunt datele?** Datele ONRC și bilanțurile se actualizează lunar, starea ANAF periodic. Câmpul `tax.freshness` spune de unde vine răspunsul (`live`, `cache`, `periodic_import`), iar `source.date` data datelor.

**Ce se întâmplă peste limită?** Răspunsul este `429` cu headerul `Retry-After`. Clienții din acest repo așteaptă singuri la limita pe minut.

**Cum citez sursa?** Când afișezi datele, menționează CarteaMare cu link spre pagina firmei (`data.links.web`).

---

## English

### What it is

A **free REST API for Romanian company data**, from official public sources: the Trade Register (ONRC), ANAF (tax authority) and the Ministry of Finance. Send a CUI (Romanian tax ID) and get JSON with:

- **company identity**: name, CUI, trade register number, EUID, legal form, status, registration date, registered address, CAEN activity code;
- **ANAF tax status**: VAT registered and since when, VAT on cash, RO e-Factura register, inactive taxpayer;
- **ANAF tax debts**;
- **financial statements 2008-2025**: revenue, profit, employees, assets, liabilities, equity;
- **risk score 0-100** with reasons;
- **search** by name, CUI or registry number, and **newly registered companies** by county and CAEN;
- **monitoring**: watch up to 1,000 companies and read their changes (VAT, e-Factura, inactive, deregistration, debts).

Every data block has a `source` field: the official source, link and data date.

### Free, with clear limits

| | No key | Free key |
|---|---|---|
| Calls | 50 a day (per IP) | **10,000 a month** |
| Per minute | 10 | 60 |
| Price | free | free, no card, no account |

Get a key with just an email address: **[carteamare.ro/en/api/key](https://carteamare.ro/en/api/key)**. CUI validation (`/validate`) is not counted.

Need more than 10,000 calls a month? Write to **contact@carteamare.ro** and tell us what you're building.

### Quick start in 30 seconds

```bash
# Company by CUI, no key needed
curl https://carteamare.ro/api/v1/companies/14399840

# With your free key in the X-API-Key header
export CARTEAMARE_API_KEY=cm_...
curl -H "X-API-Key: $CARTEAMARE_API_KEY" "https://carteamare.ro/api/v1/companies/RO14399840/financials"
```

```js
// Node 18+, no dependencies
const res = await fetch("https://carteamare.ro/api/v1/companies/14399840", {
  headers: { "X-API-Key": process.env.CARTEAMARE_API_KEY ?? "" },
});
const { data } = await res.json();
console.log(data.name, data.tax.vat.active, data.tax.e_invoice.active);
```

```python
# Python, standard library
import json, urllib.request
with urllib.request.urlopen("https://carteamare.ro/api/v1/companies/14399840") as r:
    data = json.load(r)["data"]
print(data["name"], data["tax"]["vat"]["active"], data["status"]["label"])
```

### Links

- Landing page: [carteamare.ro/en/api](https://carteamare.ro/en/api)
- Docs: [carteamare.ro/api/docs](https://carteamare.ro/api/docs)
- OpenAPI 3.1 spec: [carteamare.ro/api/v1/openapi.json](https://carteamare.ro/api/v1/openapi.json)
- Free key: [carteamare.ro/api/cheie](https://carteamare.ro/api/cheie)
- MCP server: `https://carteamare.ro/mcp` (setup: [`mcp/`](mcp))

### Examples

curl, Node.js, TypeScript, Python, PHP, C#, bulk CUI check from CSV, Google Sheets `=CUI_INFO(cui)`, Excel Power Query, n8n, Make, Zapier, and MCP setup for Claude Desktop, Claude Code, ChatGPT, Cursor and VS Code. See the [table above](#exemple). Every example runs weekly against the live API in CI.

### For AI agents and plugin directories

This repo is also a ready plugin for agent tools. The MCP server has 10 tools (6 data tools plus 4 watchlist tools that need a free key).

- Claude Code: `claude mcp add --transport http carteamare https://carteamare.ro/mcp` (plugin: `.claude-plugin/plugin.json`, `.mcp.json`)
- Gemini CLI: `gemini extensions install https://github.com/chddaniel/carteamare-api` (`gemini-extension.json`, `GEMINI.md`)
- Cursor and Grok Build: `.cursor-plugin/plugin.json`, `.mcp.json`, [Add to Cursor](https://cursor.com/en/install-mcp?name=carteamare&config=eyJ0eXBlIjoiaHR0cCIsInVybCI6Imh0dHBzOi8vY2FydGVhbWFyZS5yby9tY3AifQ%3D%3D)
- Kiro: Powers panel, Add Custom Power, Import power from GitHub, paste this repo URL (`plugin.json`, `mcp.json`, `dev.kiro/`)
- Agent Skills (Claude, OpenClaw, Kiro, Grok): [`skills/carteamare`](skills/carteamare/SKILL.md), [`skills/romanian-company-check`](skills/romanian-company-check/SKILL.md)
- Cline and other agents: [`llms-install.md`](llms-install.md)

Network endpoints used: `https://carteamare.ro/mcp` and `https://carteamare.ro/api/v1` only. No hooks, no scripts, no telemetry.

### Contributing

New language or tool? See [CONTRIBUTING.md](CONTRIBUTING.md). Questions about the data or higher limits: contact@carteamare.ro.

## License

Code in this repository: [MIT](LICENSE). The data is public data processed by CarteaMare from ONRC, the Ministry of Finance and ANAF; when you show it, credit CarteaMare with a link to the company's page.
