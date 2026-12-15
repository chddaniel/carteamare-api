// TypeScript example: "can I invoice this company with VAT?" using the typed client.
// Node 23.6+ runs .ts directly:   node vat-check.ts 14399840
// Node 22.6+:                      node --experimental-strip-types vat-check.ts 14399840
import { CarteaMare, CarteaMareError } from "../../clients/js/carteamare.mjs";
import type { Company } from "../../clients/js/carteamare.d.ts";

const cm = new CarteaMare(); // reads CARTEAMARE_API_KEY if set
const cui = process.argv[2] ?? "14399840";

try {
  const { data }: { data: Company } = await cm.company(cui);
  const vat = data.tax.vat;
  console.log(`${data.name}: ${vat.active ? `platitor de TVA din ${vat.since}` : "NU este platitor de TVA"}`);
  console.log(`e-Factura: ${data.tax.e_invoice.active ? "da" : "nu"}, inactiv ANAF: ${data.tax.anaf_inactive.active ? "da" : "nu"}`);
  console.log(`Sursa: ${data.tax.source.name}, ${data.tax.source.date} (${data.tax.freshness})`);
} catch (e) {
  if (e instanceof CarteaMareError) {
    console.error(`${e.status} ${e.code}: ${e.message}`);
    process.exit(1);
  }
  throw e;
}
