// Types for carteamare.mjs, written from https://carteamare.ro/api/v1/openapi.json

export interface Source { name: string; url: string; date: string | null; note?: string }
export interface Meta { api_version: string; generated_at: string; attribution: string; docs: string; [k: string]: unknown }
export interface Envelope<T, M = Meta> { data: T; meta: M }
export interface Flag { active: boolean | null; since: string | null }

export interface Financials {
  year: number;
  revenue: number | null; income: number | null; expenses: number | null;
  profit_gross: number | null; profit_net: number | null; employees: number | null;
  assets_fixed: number | null; assets_current: number | null; inventory: number | null;
  receivables: number | null; cash: number | null; equity: number | null;
  liabilities: number | null; capital: number | null; employees_as_filed: number | null;
  caen: string | null; template: string | null; source: Source;
}

export interface Company {
  cui: number;
  name: string | null;
  registry_number: string | null;
  euid: string | null;
  legal_form: string | null;
  registration_date: string | null;
  status: { code: string | null; label: string | null; onrc_label: string | null; radiated_date: string | null };
  caen: { code: string; name: string | null; revision: number | null } | null;
  address: {
    county: string | null; county_slug: string | null; locality: string | null; sector: number | null;
    street: string | null; postal_code: string | null; withheld: boolean; withheld_reason: string | null;
  };
  phone: string | null;
  identity_source: Source;
  tax: {
    vat: Flag; vat_on_cash: Flag; split_vat: Flag; e_invoice: Flag; anaf_inactive: Flag;
    source: Source; freshness: "live" | "cache" | "periodic_import" | "none";
  };
  debts: { on_list: boolean; total: number | null; contested: number | null; list_date: string | null; currency: string; source: Source } | null;
  risk: {
    score: number; scale: string; level: "scazut" | "mediu" | "ridicat" | "foarte_ridicat"; level_label: string;
    reasons: { code: string; points: number; text: string; data_source: string | null }[]; source: Source;
  } | null;
  latest_financials: (Financials & {
    currency: string;
    rank: { national: number | null; county: number | null; caen: number | null; caen_firms: number | null; by: string };
  }) | null;
  coverage: "full" | "anaf_only";
  links: { web: string | null; financials: string };
}

export interface ListItem {
  cui: number; name: string; brand?: string; registry_number?: string | null; legal_form?: string | null;
  registration_date?: string | null; county: string | null; locality: string | null;
  status: { code: string; label: string }; caen: string | null;
  revenue?: number | null; revenue_year?: number | null;
  links: { web: string; api: string };
}

export interface Validation {
  input: string; valid: boolean; cui: number | null;
  reason: null | "empty" | "format" | "check_digit"; message: string;
  check_digit: number | null; expected_check_digit: number | null; note: string;
}

export interface WatchEvent {
  id: number; cui: number; name: string | null; type: string; field: string;
  old: string | number | boolean; new: string | number | boolean; text: string;
  detected_at: string; data_date: string | null; source: Source; links: { web: string | null; api: string };
}

export interface RateLimit { plan: string | null; limit: number; remaining: number; reset: number }

export declare class CarteaMareError extends Error {
  status: number; code: string; retryAfter: number | null; body: unknown;
}

export declare class CarteaMare {
  constructor(opts?: { apiKey?: string; baseUrl?: string; retryOn429?: boolean; fetch?: typeof fetch });
  apiKey: string;
  baseUrl: string;
  lastRateLimit: RateLimit | null;
  request<T = unknown>(method: string, path: string, opts?: { query?: Record<string, unknown>; body?: unknown }): Promise<T>;
  company(cui: string | number): Promise<Envelope<Company>>;
  financials(cui: string | number): Promise<Envelope<{ cui: number; name: string; currency: string; years_available: string | null; years: Financials[]; source: Source; links: Record<string, string> }>>;
  search(q: string, opts?: { county?: string; status?: "active"; limit?: number; page?: number }): Promise<Envelope<ListItem[], Meta & { total: number; has_more: boolean; page: number; limit: number; match: string }>>;
  newCompanies(opts?: { days?: number; county?: string; caen?: string; limit?: number; page?: number }): Promise<Envelope<ListItem[], Meta & { total: number; has_more: boolean; window: { from: string; to: string; days: number } }>>;
  validate(cui: string | number): Promise<Envelope<Validation>>;
  usage(): Promise<Envelope<{ plan: string; used: number; limit: number; remaining: number; resets_at: string; per_minute: number }>>;
  watchlist(): Promise<Envelope<{ cui: number; name: string | null; status: string | null; county: string | null; added: string; links: Record<string, string> }[], Meta & { count: number; max: number; free_slots: number }>>;
  watch(cuis: string | number | (string | number)[]): Promise<Envelope<{ added: number[]; already: number[]; not_found: number[]; invalid: string[]; count: number; max: number }>>;
  unwatch(cui: string | number): Promise<Envelope<{ removed: number }>>;
  watchlistEvents(opts?: { after?: number; since?: string; cui?: string | number; type?: string; limit?: number }): Promise<Envelope<WatchEvent[], Meta & { count: number; has_more: boolean; next_after: number | null }>>;
}

export default CarteaMare;
