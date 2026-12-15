# JavaScript / TypeScript client

One file, no dependencies, works in Node 18+, Deno, Bun and browsers (CORS is open). Types in `carteamare.d.ts`.

```js
import { CarteaMare } from "./carteamare.mjs";

const cm = new CarteaMare({ apiKey: process.env.CARTEAMARE_API_KEY }); // key optional
const { data } = await cm.company("RO14399840");
console.log(data.name, data.tax.vat.active);

const hits = await cm.search("transilvania", { county: "cluj", limit: 5 });
const years = (await cm.financials(14399840)).data.years;
const fresh = await cm.newCompanies({ days: 30, county: "cluj", caen: "62" });
console.log(cm.lastRateLimit); // { plan, limit, remaining, reset }
```

Errors throw `CarteaMareError` with `status`, `code` (`not_found`, `invalid_cui`, `keyless_limit`, ...) and `retryAfter`. Per minute `429`s and `503`s are retried automatically after `Retry-After`.

Methods: `company`, `financials`, `search`, `newCompanies`, `validate`, `usage`, `watchlist`, `watch`, `unwatch`, `watchlistEvents`.
