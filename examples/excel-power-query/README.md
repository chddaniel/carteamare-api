# Excel Power Query (and Power BI)

Adaugă datele firmelor lângă o coloană de CUI-uri, direct în Excel, cu butonul Refresh.

Adds company data next to a column of CUIs in Excel, refreshable.

1. Pune CUI-urile într-un tabel (Ctrl+T) numit **CUIs**, cu antetul **CUI**. / Put CUIs in a table named `CUIs` with header `CUI`.
2. Opțional: o celulă cu cheia ta gratuită, numită **CarteaMareKey** (Formule > Definire nume). / Optional: a cell with your free key, named `CarteaMareKey`.
3. **Date > Preluare date > Din alte surse > Interogare necompletată**, apoi **Editor avansat**, lipește [`CarteaMare.pq`](CarteaMare.pq). / Data > Get Data > Blank Query > Advanced Editor, paste the file.
4. **Închidere și încărcare**. La prima rulare alege acces **Anonim** pentru `https://carteamare.ro`. / Close & Load; pick **Anonymous** access for `https://carteamare.ro` when asked.

Fără cheie ai 50 de cereri pe zi; cu cheie gratuită 10.000 pe lună. Fiecare CUI = 1 cerere la fiecare Refresh.

Without a key: 50 calls a day. With a free key: 10,000 a month. Each CUI is 1 call per refresh.
