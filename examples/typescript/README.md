# TypeScript

Uses the dependency free typed client in [`clients/js`](../../clients/js) (`carteamare.mjs` + `carteamare.d.ts`).

```bash
node vat-check.ts 14399840                              # Node 23.6+
node --experimental-strip-types vat-check.ts 14399840   # Node 22.6+
```

In your own project, copy `carteamare.mjs` and `carteamare.d.ts` next to your code and `import { CarteaMare } from "./carteamare.mjs"`.
