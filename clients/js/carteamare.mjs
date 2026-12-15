// CarteaMare API client for Node 18+, Deno, Bun and browsers. No dependencies.
// Docs: https://carteamare.ro/api/docs  Free key: https://carteamare.ro/api/cheie
// Types: see carteamare.d.ts next to this file.

const DEFAULT_BASE = "https://carteamare.ro/api/v1";

export class CarteaMareError extends Error {
  constructor(status, body, headers) {
    const err = (body && body.error) || {};
    super(err.message || `HTTP ${status}`);
    this.name = "CarteaMareError";
    this.status = status;
    this.code = err.code || "http_error";
    this.retryAfter = Number(headers?.get?.("retry-after")) || null;
    this.body = body;
  }
}

export class CarteaMare {
  /**
   * @param {{ apiKey?: string, baseUrl?: string, retryOn429?: boolean, fetch?: typeof fetch }} [opts]
   */
  constructor(opts = {}) {
    const env = typeof process !== "undefined" ? process.env : {};
    this.apiKey = opts.apiKey ?? env.CARTEAMARE_API_KEY ?? "";
    this.baseUrl = (opts.baseUrl || DEFAULT_BASE).replace(/\/$/, "");
    this.retryOn429 = opts.retryOn429 ?? true;
    this._fetch = opts.fetch || globalThis.fetch.bind(globalThis);
    /** Rate limit headers from the last counted answer. */
    this.lastRateLimit = null;
  }

  async request(method, path, { query, body } = {}) {
    const url = new URL(this.baseUrl + path);
    for (const [k, v] of Object.entries(query || {})) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
    const headers = { Accept: "application/json" };
    if (this.apiKey) headers["X-API-Key"] = this.apiKey;
    if (body !== undefined) headers["Content-Type"] = "application/json";

    for (let attempt = 0; ; attempt++) {
      const res = await this._fetch(url, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      if (res.headers.get("x-ratelimit-limit")) {
        this.lastRateLimit = {
          plan: res.headers.get("x-api-plan"),
          limit: Number(res.headers.get("x-ratelimit-limit")),
          remaining: Number(res.headers.get("x-ratelimit-remaining")),
          reset: Number(res.headers.get("x-ratelimit-reset")),
        };
      }
      const text = await res.text();
      let json = null;
      try { json = text ? JSON.parse(text) : null; } catch { json = { error: { code: "bad_json", message: text.slice(0, 200) } }; }
      if (res.ok) return json;

      const wait = Number(res.headers.get("retry-after"));
      const retryable = res.status === 503 || (res.status === 429 && json?.error?.code === "rate_limited");
      if (this.retryOn429 && retryable && attempt < 2 && wait > 0 && wait <= 65) {
        await new Promise((r) => setTimeout(r, wait * 1000));
        continue;
      }
      throw new CarteaMareError(res.status, json, res.headers);
    }
  }

  /** Company profile by CUI (with or without RO). */
  company(cui) { return this.request("GET", `/companies/${encodeURIComponent(cui)}`); }
  /** All filed financial statements, oldest year first. */
  financials(cui) { return this.request("GET", `/companies/${encodeURIComponent(cui)}/financials`); }
  /** Search by name, CUI or trade register number. */
  search(q, opts = {}) { return this.request("GET", "/search", { query: { q, ...opts } }); }
  /** Newly registered companies. */
  newCompanies(opts = {}) { return this.request("GET", "/companies/new", { query: opts }); }
  /** CUI check digit validation. Free, not counted. */
  validate(cui) { return this.request("GET", `/validate/${encodeURIComponent(cui)}`); }
  /** Monthly usage of your key. Needs a key. */
  usage() { return this.request("GET", "/usage"); }
  /** Watchlist (needs a key). */
  watchlist() { return this.request("GET", "/watchlist"); }
  watch(cuis) { return this.request("POST", "/watchlist", { body: { cuis: [].concat(cuis).map(String) } }); }
  unwatch(cui) { return this.request("DELETE", `/watchlist/${encodeURIComponent(cui)}`); }
  watchlistEvents(opts = {}) { return this.request("GET", "/watchlist/events", { query: opts }); }
}

export default CarteaMare;
