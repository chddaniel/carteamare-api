# MCP: date despre firme din România în Claude, ChatGPT, Cursor

Serverul MCP CarteaMare le dă asistenților AI acces direct la datele firmelor din România: caută firme, citește fișa după CUI, bilanțurile 2008-2025, verifică TVA și e-Factura la ANAF, firme noi. Aceleași limite ca API-ul: 50 de cereri pe zi fără cheie, 10.000 pe lună cu cheie gratuită.

The CarteaMare MCP server gives AI assistants direct access to Romanian company data. Same limits as the REST API.

**Server URL:** `https://carteamare.ro/mcp` (Streamable HTTP). For connector screens that want OAuth: `https://carteamare.ro/mcp/oauth` (sign in with your emailed free key).

**Tools (10):** `search_companies`, `get_company`, `get_financials`, `check_vat_invoice`, `new_companies`, `validate_cui`, plus four watchlist tools that need a free key: `watchlist_add`, `watchlist_changes`, `watchlist_list`, `watchlist_remove`

**Key (optional, free):** [carteamare.ro/api/cheie](https://carteamare.ro/api/cheie). Send it as `X-API-Key: <key>`, `Authorization: Bearer <key>`, or add `?key=<key>` to the URL for apps that only take a URL. Hosted assistants (Claude.ai, ChatGPT) call from shared IP addresses, so use a key there.

## Claude Code

```bash
claude mcp add --transport http carteamare https://carteamare.ro/mcp
# with a key
claude mcp add --transport http carteamare https://carteamare.ro/mcp --header "X-API-Key: $CARTEAMARE_API_KEY"
```

## Claude Desktop and Claude.ai

**Settings > Connectors > Add custom connector**, name `CarteaMare`, URL `https://carteamare.ro/mcp/oauth` (sign in with your free key), or with the key in the URL:

```
https://carteamare.ro/mcp?key=YOUR_KEY
```

Or in `claude_desktop_config.json` (Settings > Developer > Edit Config), through [`mcp-remote`](https://www.npmjs.com/package/mcp-remote) (needs Node.js):

```json
{
  "mcpServers": {
    "carteamare": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://carteamare.ro/mcp", "--header", "X-API-Key:${CARTEAMARE_API_KEY}"],
      "env": { "CARTEAMARE_API_KEY": "YOUR_KEY" }
    }
  }
}
```

## ChatGPT

**Settings > Apps & Connectors > Advanced settings**, turn on **Developer mode**, then **Create**:

- Name: `CarteaMare`
- MCP server URL: `https://carteamare.ro/mcp?key=YOUR_KEY`
- Authentication: **No authentication**

## Cursor

`~/.cursor/mcp.json` (global) or `.cursor/mcp.json` (project):

```json
{
  "mcpServers": {
    "carteamare": {
      "url": "https://carteamare.ro/mcp",
      "headers": { "X-API-Key": "${env:CARTEAMARE_API_KEY}" }
    }
  }
}
```

One click, no key: [![Add to Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=carteamare&config=eyJ0eXBlIjoiaHR0cCIsInVybCI6Imh0dHBzOi8vY2FydGVhbWFyZS5yby9tY3AifQ%3D%3D) This repo is also a plugin for Cursor and Grok Build: it ships `.mcp.json`, `.cursor-plugin/plugin.json` and a `romanian-company-check` skill.

## VS Code (Copilot agent mode)

`.vscode/mcp.json`:

```json
{
  "servers": {
    "carteamare": {
      "type": "http",
      "url": "https://carteamare.ro/mcp",
      "headers": { "X-API-Key": "${input:carteamare-key}" }
    }
  },
  "inputs": [
    { "id": "carteamare-key", "type": "promptString", "description": "CarteaMare API key (free: carteamare.ro/api/cheie)", "password": true }
  ]
}
```

## Windsurf

`~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "carteamare": { "serverUrl": "https://carteamare.ro/mcp?key=YOUR_KEY" }
  }
}
```

## Întrebări de încercat / Prompts to try

- "Este firma cu CUI 14399840 plătitoare de TVA? Pot să îi emit factură cu TVA?"
- "Caută firma Banca Transilvania și arată-mi cifra de afaceri pe ultimii 5 ani."
- "Ce firme de IT (CAEN 62) s-au înființat în Cluj în ultima lună?"
- "Compare revenue and profit for eMAG and Altex over the last 3 years."
- "Has company RO5022670 got ANAF tax debts or a high risk score?"

## Test it yourself

[`smoke_mcp.sh`](../scripts/smoke_mcp.sh) sends `initialize` and `tools/list` with curl.
