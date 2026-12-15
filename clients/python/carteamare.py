"""CarteaMare API client for Python 3.8+. Standard library only.

Docs: https://carteamare.ro/api/docs   Free key: https://carteamare.ro/api/cheie

    from carteamare import CarteaMare
    cm = CarteaMare()                      # reads CARTEAMARE_API_KEY if set
    firma = cm.company("RO14399840")["data"]
    print(firma["name"], firma["tax"]["vat"]["active"])
"""

import json
import os
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Dict, Iterable, Optional, Union

__all__ = ["CarteaMare", "CarteaMareError"]
__version__ = "1.0.0"

DEFAULT_BASE = "https://carteamare.ro/api/v1"
Cui = Union[str, int]
Json = Dict[str, Any]


class CarteaMareError(Exception):
    """API error. `code` is the stable error code (e.g. not_found, keyless_limit)."""

    def __init__(self, status: int, body: Optional[Json], retry_after: Optional[int] = None):
        err = (body or {}).get("error") or {}
        super().__init__(err.get("message") or "HTTP %d" % status)
        self.status = status
        self.code = err.get("code", "http_error")
        self.retry_after = retry_after
        self.body = body


class CarteaMare:
    def __init__(self, api_key: Optional[str] = None, base_url: str = DEFAULT_BASE,
                 retry_on_429: bool = True, timeout: float = 30.0):
        self.api_key = api_key if api_key is not None else os.environ.get("CARTEAMARE_API_KEY", "")
        self.base_url = base_url.rstrip("/")
        self.retry_on_429 = retry_on_429
        self.timeout = timeout
        self.last_rate_limit: Optional[Json] = None

    def request(self, method: str, path: str, query: Optional[Json] = None, body: Any = None) -> Json:
        url = self.base_url + path
        if query:
            clean = {k: v for k, v in query.items() if v not in (None, "")}
            if clean:
                url += "?" + urllib.parse.urlencode(clean)
        headers = {"Accept": "application/json", "User-Agent": "carteamare-python/" + __version__}
        if self.api_key:
            headers["X-API-Key"] = self.api_key
        data = None
        if body is not None:
            data = json.dumps(body).encode("utf-8")
            headers["Content-Type"] = "application/json"

        attempt = 0
        while True:
            req = urllib.request.Request(url, data=data, headers=headers, method=method)
            try:
                with urllib.request.urlopen(req, timeout=self.timeout) as res:
                    self._remember(res.headers)
                    return json.loads(res.read().decode("utf-8"))
            except urllib.error.HTTPError as e:
                self._remember(e.headers)
                raw = e.read().decode("utf-8", "replace")
                try:
                    payload = json.loads(raw)
                except ValueError:
                    payload = {"error": {"code": "bad_json", "message": raw[:200]}}
                wait = int(e.headers.get("Retry-After") or 0)
                code = (payload.get("error") or {}).get("code")
                retryable = e.code == 503 or (e.code == 429 and code == "rate_limited")
                if self.retry_on_429 and retryable and attempt < 2 and 0 < wait <= 65:
                    attempt += 1
                    time.sleep(wait)
                    continue
                raise CarteaMareError(e.code, payload, wait or None) from None

    def _remember(self, headers) -> None:
        if headers and headers.get("X-RateLimit-Limit"):
            self.last_rate_limit = {
                "plan": headers.get("X-API-Plan"),
                "limit": int(headers.get("X-RateLimit-Limit")),
                "remaining": int(headers.get("X-RateLimit-Remaining") or 0),
                "reset": int(headers.get("X-RateLimit-Reset") or 0),
            }

    @staticmethod
    def _p(cui: Cui) -> str:
        return urllib.parse.quote(str(cui).strip(), safe="")

    def company(self, cui: Cui) -> Json:
        """Company profile by CUI (with or without RO)."""
        return self.request("GET", "/companies/" + self._p(cui))

    def financials(self, cui: Cui) -> Json:
        """All filed financial statements, oldest year first."""
        return self.request("GET", "/companies/%s/financials" % self._p(cui))

    def search(self, q: str, county: Optional[str] = None, status: Optional[str] = None,
               limit: Optional[int] = None, page: Optional[int] = None) -> Json:
        """Search by name, CUI or trade register number."""
        return self.request("GET", "/search", {"q": q, "county": county, "status": status, "limit": limit, "page": page})

    def new_companies(self, days: Optional[int] = None, county: Optional[str] = None, caen: Optional[str] = None,
                      limit: Optional[int] = None, page: Optional[int] = None) -> Json:
        """Newly registered companies."""
        return self.request("GET", "/companies/new", {"days": days, "county": county, "caen": caen, "limit": limit, "page": page})

    def validate(self, cui: Cui) -> Json:
        """CUI check digit validation. Free, not counted."""
        return self.request("GET", "/validate/" + self._p(cui))

    def usage(self) -> Json:
        """Monthly usage of your key (needs a key)."""
        return self.request("GET", "/usage")

    def watchlist(self) -> Json:
        return self.request("GET", "/watchlist")

    def watch(self, cuis: Union[Cui, Iterable[Cui]]) -> Json:
        items = [cuis] if isinstance(cuis, (str, int)) else list(cuis)
        return self.request("POST", "/watchlist", body={"cuis": [str(c) for c in items]})

    def unwatch(self, cui: Cui) -> Json:
        return self.request("DELETE", "/watchlist/" + self._p(cui))

    def watchlist_events(self, after: Optional[int] = None, since: Optional[str] = None, cui: Optional[Cui] = None,
                         type: Optional[str] = None, limit: Optional[int] = None) -> Json:
        return self.request("GET", "/watchlist/events", {"after": after, "since": since, "cui": cui, "type": type, "limit": limit})
