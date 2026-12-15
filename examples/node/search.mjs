// Search companies by name, CUI or trade register number. Node 18+.
//   node search.mjs "transilvania" cluj
const q = process.argv[2] || "emag";
const county = process.argv[3] || "";
const url = new URL("https://carteamare.ro/api/v1/search");
url.searchParams.set("q", q);
url.searchParams.set("limit", "5");
if (county) url.searchParams.set("county", county);

const headers = process.env.CARTEAMARE_API_KEY ? { "X-API-Key": process.env.CARTEAMARE_API_KEY } : {};
const res = await fetch(url, { headers });
const body = await res.json();
if (!res.ok) { console.error(body.error); process.exit(1); }

console.log(`${body.meta.total} rezultate pentru "${q}" (match: ${body.meta.match})`);
for (const f of body.data) {
  console.log(`${String(f.cui).padEnd(10)} ${f.name}${f.brand ? ` [${f.brand}]` : ""}  ${f.county ?? ""}  ${f.status.label}`);
}
