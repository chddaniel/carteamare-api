# Python

| File | What | Needs |
|---|---|---|
| [`company.py`](company.py) | Company by CUI | standard library |
| [`financials_requests.py`](financials_requests.py) | Financials table, all years | `pip install requests` |
| [`client_example.py`](client_example.py) | Validation + search with the typed client | standard library |

```bash
python3 company.py 14399840
export CARTEAMARE_API_KEY=cm_...   # optional, free at https://carteamare.ro/api/cheie
python3 financials_requests.py 14399840
```
