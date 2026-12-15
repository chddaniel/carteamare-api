"""Company by CUI with the Python standard library (no pip install).

    python3 company.py 14399840
    CARTEAMARE_API_KEY=cm_... python3 company.py RO14399840
"""
import json
import os
import sys
import urllib.error
import urllib.request

cui = sys.argv[1] if len(sys.argv) > 1 else "14399840"
# Set a User-Agent: the default "Python-urllib" one is refused (403) by the site firewall.
headers = {"Accept": "application/json", "User-Agent": "carteamare-example/1.0"}
if os.environ.get("CARTEAMARE_API_KEY"):
    headers["X-API-Key"] = os.environ["CARTEAMARE_API_KEY"]

req = urllib.request.Request("https://carteamare.ro/api/v1/companies/" + cui, headers=headers)
try:
    with urllib.request.urlopen(req, timeout=30) as res:
        firma = json.load(res)["data"]
except urllib.error.HTTPError as e:
    try:
        err = json.load(e)["error"]
    except (ValueError, KeyError):
        err = {"code": "http_error", "message": e.reason}
    sys.exit("%s %s: %s" % (e.code, err["code"], err["message"]))

tax = firma["tax"]
print("%s (CUI %s)" % (firma["name"], firma["cui"]))
print("Stare:", firma["status"]["label"])
print("TVA:", "da" if tax["vat"]["active"] else "nu", "| e-Factura:", "da" if tax["e_invoice"]["active"] else "nu")
if firma["debts"]:
    print("Datorii ANAF:", firma["debts"]["total"], "lei")
if firma["risk"]:
    print("Scor de risc: %s/100 (%s)" % (firma["risk"]["score"], firma["risk"]["level_label"]))
lf = firma["latest_financials"]
if lf:
    lei = lambda n: "n/a" if n is None else "{:,} lei".format(n).replace(",", ".")
    print("%s: cifra de afaceri %s, profit net %s" % (lf["year"], lei(lf["revenue"]), lei(lf["profit_net"])))
print(firma["links"]["web"])
