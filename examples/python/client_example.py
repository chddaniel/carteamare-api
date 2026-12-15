"""Same calls with the small typed client in clients/python (stdlib only).

    python3 client_example.py
"""
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "clients", "python"))
from carteamare import CarteaMare, CarteaMareError  # noqa: E402

cm = CarteaMare()  # reads CARTEAMARE_API_KEY if set

print(cm.validate("RO14399840")["data"]["message"])  # free, not counted

try:
    hits = cm.search("banca transilvania", limit=3)
    for f in hits["data"]:
        print(f["cui"], f["name"], f["county"])
    print("Rate limit:", cm.last_rate_limit)
except CarteaMareError as e:
    print(e.status, e.code, e)
