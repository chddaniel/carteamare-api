# Google Sheets: `=CUI_INFO(cui)`

Funcție personalizată pentru Google Sheets: scrii un CUI, primești denumirea, starea, TVA, e-Factura, inactiv ANAF, județul, CAEN, datoriile ANAF, scorul de risc și cifra de afaceri.

A Google Sheets custom function: type a CUI, get the company row.

1. Deschide foaia, apoi **Extensii > Apps Script** / Open **Extensions > Apps Script**.
2. Lipește [`Code.gs`](Code.gs), salvează / Paste `Code.gs`, save.
3. **Setările proiectului > Proprietăți script**: `CARTEAMARE_API_KEY` = cheia ta gratuită de la [carteamare.ro/api/cheie](https://carteamare.ro/api/cheie).
4. În celulă / In a cell:

```
=CUI_INFO("RO14399840")          13 coloane: denumire, stare, TVA, e-Factura...
=CUI_INFO(A2:A100; TRUE)         o coloană întreagă, cu rând de antet
=CUI_FIELD(A2; "tax.vat.since")  un singur câmp
=CUI_FIELD(A2; "address.street")
```

(Foile în engleză folosesc `,` în loc de `;` / English locale sheets use `,` instead of `;`.)

Use a key: without one, every Sheets user shares Google's IP addresses and the keyless allowance runs out fast. Answers are cached 6 hours, so recalculations do not spend calls.
