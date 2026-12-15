"""Bulk CUI check from a CSV: validate, then fetch status, VAT, e-Factura, debts and risk.

    python3 bulk_check.py cuis.csv out.csv

Input: a CSV with a column named `cui` (or the first column). Standard library only.
Invalid CUIs are caught by /validate, which is free and not counted.
Paced to stay under the per minute limit: 10/min without a key, 60/min with a free key.
Without a key you get 50 calls a day; for real lists get a free key: https://carteamare.ro/api/cheie
"""
import csv
import json
import os
import sys
import time
import urllib.error
import urllib.request

BASE = "https://carteamare.ro/api/v1"
KEY = os.environ.get("CARTEAMARE_API_KEY", "")
PAUSE = 1.05 if KEY else 6.1  # seconds between counted calls
FIELDS = ["cui_input", "valid", "cui", "name", "status", "vat", "vat_since", "e_invoice",
          "anaf_inactive", "debts_total", "risk_score", "risk_level", "revenue", "revenue_year", "url", "error"]


def get(path):
    # A User-Agent is required: the default "Python-urllib" one is refused (403) by the site firewall.
    headers = {"Accept": "application/json", "User-Agent": "carteamare-bulk-check/1.0"}
    if KEY:
        headers["X-API-Key"] = KEY
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(BASE + path, headers=headers), timeout=30) as r:
                return 200, json.load(r)
        except urllib.error.HTTPError as e:
            try:
                body = json.load(e)
                body["error"]["code"]
            except (ValueError, KeyError, TypeError):
                body = {"error": {"code": "http_%d" % e.code, "message": str(e.reason)}}
            wait = int(e.headers.get("Retry-After") or 0)
            if e.code in (429, 503) and body["error"]["code"] in ("rate_limited", "unavailable") and wait <= 65 and attempt < 2:
                time.sleep(max(wait, 1))
                continue
            return e.code, body


def read_cuis(path):
    with open(path, newline="", encoding="utf-8-sig") as fh:
        rows = list(csv.reader(fh))
    if not rows:
        return []
    header = [h.strip().lower() for h in rows[0]]
    col = header.index("cui") if "cui" in header else 0
    start = 1 if (header and not header[col].lstrip("ro").isdigit()) else 0
    return [r[col].strip() for r in rows[start:] if len(r) > col and r[col].strip()]


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else "cuis.csv"
    dst = sys.argv[2] if len(sys.argv) > 2 else "out.csv"
    cuis = read_cuis(src)
    with open(dst, "w", newline="", encoding="utf-8") as fh:
        w = csv.DictWriter(fh, fieldnames=FIELDS)
        w.writeheader()
        for i, raw in enumerate(cuis, 1):
            row = {"cui_input": raw}
            vstatus, v = get("/validate/" + urllib.request.quote(raw))
            if vstatus != 200:
                sys.exit("Stop: /validate answered %s %s" % (vstatus, v["error"]["message"]))
            row["valid"] = v["data"]["valid"]
            if not row["valid"]:
                row["error"] = v["data"]["message"]
            else:
                status, body = get("/companies/" + str(v["data"]["cui"]))
                if status == 200:
                    f = body["data"]
                    lf = f.get("latest_financials") or {}
                    row.update(
                        cui=f["cui"], name=f["name"], status=f["status"]["label"],
                        vat=f["tax"]["vat"]["active"], vat_since=f["tax"]["vat"]["since"],
                        e_invoice=f["tax"]["e_invoice"]["active"], anaf_inactive=f["tax"]["anaf_inactive"]["active"],
                        debts_total=(f.get("debts") or {}).get("total"),
                        risk_score=(f.get("risk") or {}).get("score"), risk_level=(f.get("risk") or {}).get("level"),
                        revenue=lf.get("revenue"), revenue_year=lf.get("year"), url=f["links"]["web"],
                    )
                else:
                    row["error"] = "%s %s" % (status, body["error"]["code"])
                    if body["error"]["code"] in ("keyless_limit", "quota_exceeded", "ip_limit"):
                        w.writerow(row)
                        sys.exit("Stop: " + body["error"]["message"])
                time.sleep(PAUSE)
            w.writerow(row)
            print("%d/%d %s %s" % (i, len(cuis), raw, row.get("name") or row.get("error")))
    print("Gata:", dst)


if __name__ == "__main__":
    main()
