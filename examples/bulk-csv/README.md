# Verificare CUI în masă din CSV / Bulk CUI check from CSV

Citește o listă de CUI-uri dintr-un CSV și scrie un CSV nou cu denumire, stare, TVA, e-Factura, inactiv ANAF, datorii ANAF, scor de risc și cifra de afaceri.

Reads CUIs from a CSV and writes a new CSV with name, status, VAT, e-Factura, ANAF inactive flag, ANAF debts, risk score and revenue.

```bash
python3 bulk_check.py cuis.csv out.csv
CARTEAMARE_API_KEY=cm_... python3 bulk_check.py clienti.csv rezultat.csv
```

- Checks every CUI with `/validate` first (free, not counted), so typos cost nothing.
- Paces itself: 10 calls a minute without a key, 60 with a free key; waits on `Retry-After`.
- Stops cleanly with a message when the daily or monthly quota is reached.
- 1 counted call per valid CUI: a free key covers 10,000 CUIs a month.

No code? The site has a [bulk check page](https://carteamare.ro/verificare-cui-multipla) for up to 100 CUIs with CSV export.
