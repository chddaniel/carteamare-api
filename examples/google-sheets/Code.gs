/**
 * CarteaMare for Google Sheets: =CUI_INFO(cui) and =CUI_FIELD(cui, "field").
 *
 * Setup (2 minutes):
 * 1. Extensions > Apps Script, paste this file, Save.
 * 2. Project Settings (gear) > Script Properties > Add property:
 *    CARTEAMARE_API_KEY = your free key from https://carteamare.ro/api/cheie
 *    (Without a key, all Google Sheets users share Google's IP addresses and the
 *    keyless allowance, so you will quickly see "limit" errors. Use a key.)
 * 3. In a cell: =CUI_INFO("RO14399840")  or  =CUI_FIELD(A2, "tax.vat.active")
 *
 * Results are cached for 6 hours, so recalculating the sheet does not spend calls.
 */

var CM_BASE = "https://carteamare.ro/api/v1";
var CM_HEADERS = ["Denumire", "Stare", "Platitor TVA", "e-Factura", "Inactiv ANAF", "Judet", "Localitate", "CAEN", "Datorii ANAF (lei)", "Scor risc", "Cifra de afaceri (lei)", "An bilant", "Link"];

/**
 * Company data by CUI: name, status, VAT, e-Factura, inactive, county, locality, CAEN, ANAF debts, risk, revenue, year, link.
 * Fills one row, 13 columns. Use =CUI_INFO(A2:A50) for a whole column.
 *
 * @param {string|number|Array} cui CUI with or without RO, or a range of CUIs.
 * @param {boolean} withHeader Optional. TRUE adds a header row on top.
 * @return Company data from CarteaMare (ONRC, ANAF, Ministerul Finantelor).
 * @customfunction
 */
function CUI_INFO(cui, withHeader) {
  var list = Array.isArray(cui) ? cui.map(function (r) { return r[0]; }) : [cui];
  var rows = list.map(function (c) {
    if (c === "" || c === null) return CM_HEADERS.map(function () { return ""; });
    var f = cmCompany_(c);
    if (f.error) return [f.error].concat(CM_HEADERS.slice(1).map(function () { return ""; }));
    var lf = f.latest_financials || {};
    return [
      f.name, f.status.label,
      yesNo_(f.tax.vat.active), yesNo_(f.tax.e_invoice.active), yesNo_(f.tax.anaf_inactive.active),
      f.address.county || "", f.address.locality || "", f.caen ? f.caen.code : "",
      f.debts ? f.debts.total : "", f.risk ? f.risk.score : "",
      lf.revenue == null ? "" : lf.revenue, lf.year || "", f.links.web || ""
    ];
  });
  return withHeader ? [CM_HEADERS].concat(rows) : rows;
}

/**
 * One field from the company profile, by path. Examples: "name", "tax.vat.active",
 * "tax.vat.since", "address.street", "latest_financials.profit_net", "risk.level".
 *
 * @param {string|number} cui CUI with or without RO.
 * @param {string} path Dot path into the JSON answer (see https://carteamare.ro/api/docs).
 * @return The value, or an empty cell.
 * @customfunction
 */
function CUI_FIELD(cui, path) {
  var f = cmCompany_(cui);
  if (f.error) return f.error;
  var v = String(path).split(".").reduce(function (o, k) { return o == null ? null : o[k]; }, f);
  return v == null ? "" : (typeof v === "object" ? JSON.stringify(v) : v);
}

function cmCompany_(cui) {
  var id = String(cui).trim().toUpperCase().replace(/^RO/, "").replace(/\s/g, "");
  var cache = CacheService.getScriptCache();
  var hit = cache.get("cm_" + id);
  if (hit) return JSON.parse(hit);

  var headers = { Accept: "application/json" };
  var key = PropertiesService.getScriptProperties().getProperty("CARTEAMARE_API_KEY");
  if (key) headers["X-API-Key"] = key;

  var res = UrlFetchApp.fetch(CM_BASE + "/companies/" + encodeURIComponent(id), { headers: headers, muteHttpExceptions: true });
  var body = JSON.parse(res.getContentText());
  var out;
  if (res.getResponseCode() === 200) {
    out = body.data;
    cache.put("cm_" + id, JSON.stringify(out), 21600);
  } else {
    out = { error: "Eroare " + res.getResponseCode() + ": " + body.error.message };
    if (body.error.code === "not_found" || body.error.code === "invalid_cui") cache.put("cm_" + id, JSON.stringify(out), 21600);
  }
  return out;
}

function yesNo_(v) { return v === true ? "Da" : v === false ? "Nu" : ""; }
