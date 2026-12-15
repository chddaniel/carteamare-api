// Runs examples/google-sheets/Code.gs in Node with minimal stand-ins for
// UrlFetchApp, CacheService and PropertiesService, then calls CUI_INFO and CUI_FIELD.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import vm from "node:vm";

const code = readFileSync(new URL("../examples/google-sheets/Code.gs", import.meta.url), "utf8");
const store = new Map();
const ctx = {
  console,
  JSON,
  UrlFetchApp: {
    fetch(url, opts) {
      // synchronous fetch, like Apps Script: shell out to curl
      const args = ["-sS", "-w", "\n%{http_code}", url];
      for (const [k, v] of Object.entries(opts.headers || {})) args.push("-H", `${k}: ${v}`);
      const out = execFileSync("curl", args, { encoding: "utf8" });
      const i = out.lastIndexOf("\n");
      return { getContentText: () => out.slice(0, i), getResponseCode: () => Number(out.slice(i + 1)) };
    },
  },
  CacheService: { getScriptCache: () => ({ get: (k) => store.get(k) ?? null, put: (k, v) => store.set(k, v) }) },
  PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => process.env[k] || null }) },
};
vm.createContext(ctx);
vm.runInContext(code, ctx);

const cui = process.argv[2] || "RO14399840";
const rows = ctx.CUI_INFO(cui, true);
if (rows.length !== 2 || rows[0].length !== 13 || rows[1].length !== 13) throw new Error("CUI_INFO shape " + JSON.stringify(rows));
if (String(rows[1][0]).startsWith("Eroare")) throw new Error(rows[1][0]);
const vat = ctx.CUI_FIELD(cui, "tax.vat.active"); // served from cache, no extra call
if (typeof vat !== "boolean") throw new Error("CUI_FIELD tax.vat.active = " + vat);
console.log(rows[0].join(" | "));
console.log(rows[1].join(" | "));
console.log("CUI_FIELD tax.vat.active =", vat);
