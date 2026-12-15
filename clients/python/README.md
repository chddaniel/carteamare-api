# Python client

One file, standard library only, Python 3.8+. Copy `carteamare.py` into your project.

```python
from carteamare import CarteaMare, CarteaMareError

cm = CarteaMare()  # reads CARTEAMARE_API_KEY if set; key optional
firma = cm.company("RO14399840")["data"]
print(firma["name"], firma["tax"]["vat"]["active"])

for f in cm.search("transilvania", county="cluj", limit=5)["data"]:
    print(f["cui"], f["name"])

years = cm.financials(14399840)["data"]["years"]
noi = cm.new_companies(days=30, county="cluj", caen="62")
print(cm.last_rate_limit)  # {'plan', 'limit', 'remaining', 'reset'}
```

Errors raise `CarteaMareError` with `.status`, `.code` and `.retry_after`. Per minute `429`s and `503`s are retried automatically.

Methods: `company`, `financials`, `search`, `new_companies`, `validate`, `usage`, `watchlist`, `watch`, `unwatch`, `watchlist_events`.
