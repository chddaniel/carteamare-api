"""Financial statements 2008-2025 with `requests` (pip install requests).

    python3 financials_requests.py 14399840
"""
import os
import sys

import requests

cui = sys.argv[1] if len(sys.argv) > 1 else "14399840"
headers = {"X-API-Key": os.environ["CARTEAMARE_API_KEY"]} if os.environ.get("CARTEAMARE_API_KEY") else {}

r = requests.get("https://carteamare.ro/api/v1/companies/%s/financials" % cui, headers=headers, timeout=30)
if r.status_code == 429:
    sys.exit("Limita atinsa, reincearca peste %s secunde" % r.headers.get("Retry-After"))
r.raise_for_status()
data = r.json()["data"]

print(data["name"])
print("%-6s %18s %18s %10s" % ("An", "Cifra de afaceri", "Profit net", "Angajati"))
for y in data["years"]:
    print("%-6s %18s %18s %10s" % (y["year"], y["revenue"], y["profit_net"], y["employees"]))
