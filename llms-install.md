# Install CarteaMare MCP (instructions for AI agents)

CarteaMare is a hosted remote MCP server. Nothing to clone, build or run locally. No key is needed to start.

- Server URL: `https://carteamare.ro/mcp`
- Transport: Streamable HTTP (not SSE, not stdio)
- Authentication: none for 50 calls a day per IP. Optional free key for 10,000 calls a month, sent as the header `X-API-Key: <key>` (or `Authorization: Bearer <key>`). Get a key by email at https://carteamare.ro/api/cheie. Do not ask the user for a key unless a call returns a rate limit error or a watchlist tool is needed.

## Cline

Add this to `cline_mcp_settings.json`:

```json
{
  "mcpServers": {
    "carteamare": {
      "url": "https://carteamare.ro/mcp",
      "type": "streamableHttp",
      "disabled": false
    }
  }
}
```

With a key, add `"headers": { "X-API-Key": "THE_KEY" }`.

Or with the Cline CLI: `cline mcp install carteamare --transport http https://carteamare.ro/mcp`

## Other clients

- Claude Code: `claude mcp add --transport http carteamare https://carteamare.ro/mcp`
- Cursor, Windsurf, VS Code: `{ "mcpServers": { "carteamare": { "url": "https://carteamare.ro/mcp" } } }`

## Check it works

Call the tool `validate_cui` with `{"cui": "5022670"}`. It is free and returns whether the CUI is well formed. Then call `search_companies` with `{"query": "Dedeman"}`.

## Tools (10)

`search_companies`, `get_company`, `get_financials`, `check_vat_invoice`, `new_companies`, `validate_cui`, `watchlist_add`, `watchlist_changes`, `watchlist_list`, `watchlist_remove`. The four watchlist tools need a free key.

Docs: https://carteamare.ro/api/docs . Contact: contact@carteamare.ro
