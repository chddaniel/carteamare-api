// Company by CUI with Node 18+ built-in fetch. No dependencies.
//   node company.mjs 14399840
// Optional free key: export CARTEAMARE_API_KEY=cm_...  (https://carteamare.ro/api/cheie)

const cui = process.argv[2] || "14399840";
const headers = { Accept: "application/json" };
if (process.env.CARTEAMARE_API_KEY) headers["X-API-Key"] = process.env.CARTEAMARE_API_KEY;

const res = await fetch(`https://carteamare.ro/api/v1/companies/${encodeURIComponent(cui)}`, { headers });
const body = await res.json();

if (!res.ok) {
  // body.error.code: invalid_cui, not_found, keyless_limit, rate_limited...
  console.error(`${res.status} ${body.error.code}: ${body.error.message}`);
  if (res.headers.get("retry-after")) console.error(`Retry after ${res.headers.get("retry-after")} s`);
  process.exit(1);
}

const f = body.data;
const lei = (n) => (n == null ? "n/a" : new Intl.NumberFormat("ro-RO").format(n) + " lei");
console.log(`${f.name} (CUI ${f.cui}, ${f.registry_number ?? "fara nr. ONRC"})`);
console.log(`Stare: ${f.status.label}  |  CAEN ${f.caen?.code ?? "-"} ${f.caen?.name ?? ""}`);
console.log(`TVA: ${f.tax.vat.active ? "da" : "nu"}  |  e-Factura: ${f.tax.e_invoice.active ? "da" : "nu"}  |  Inactiv ANAF: ${f.tax.anaf_inactive.active ? "da" : "nu"}`);
console.log(`Datorii ANAF: ${f.debts ? lei(f.debts.total) : "n/a"}  |  Risc: ${f.risk ? `${f.risk.score}/100 (${f.risk.level_label})` : "n/a"}`);
if (f.latest_financials) {
  const b = f.latest_financials;
  console.log(`${b.year}: cifra de afaceri ${lei(b.revenue)}, profit net ${lei(b.profit_net)}, ${b.employees ?? "?"} angajati`);
}
console.log(f.links.web);
console.log(`Plan ${res.headers.get("x-api-plan")}, raman ${res.headers.get("x-ratelimit-remaining")} cereri`);
