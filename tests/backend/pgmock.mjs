// Enough PostgREST semantics for supabase-js: filters (eq, ilike, in, gte, lte, lt, gt, neq, is),
// select, order, limit/offset, max-rows, single/maybeSingle (Accept: pgrst.object), insert/upsert/update with return=representation.
// Records every write so two implementations can be compared.
export function makeDb(seed, { maxRows = Infinity } = {}) {
  const t = structuredClone(seed); const writes = []; let n = 1;
  const id = () => `00000000-0000-4000-8000-${String(n++).padStart(12, "0")}`;
  const cmp = (row, k, opv) => {
    const i = opv.indexOf("."); const op = opv.slice(0, i); const v = opv.slice(i + 1); const x = row[k];
    switch (op) {
      case "eq": return String(x) === v; case "neq": return String(x) !== v;
      case "ilike": return new RegExp("^" + v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/%/g, ".*").replace(/\\\*/g, ".*") + "$", "i").test(String(x ?? ""));
      case "in": return v.replace(/^\(|\)$/g, "").split(",").map((s) => s.replace(/^"|"$/g, "")).includes(String(x));
      case "gte": return x >= v; case "lte": return x <= v; case "gt": return x > v; case "lt": return x < v;
      case "is": return v === "null" ? x == null : String(x) === v;
      default: throw new Error("op " + op);
    }
  };
  const onInsert = (table, row) => {
    if (table === "leads") {
      const it = row.interest_type ?? "selling";
      row.campaign_id ??= t.campaigns.find((c) => c.slug === ({ selling: "seller", buying: "buyer", both: "both", investment: "investor", consultation: "general" }[it] ?? "general"))?.id;
      row.status ??= "active"; row.current_step ??= 0; row.created_at ??= new Date().toISOString();
    }
    return row;
  };
  async function fetchMock(url, init = {}) {
    const u = new URL(url); const method = init.method ?? "GET";
    const headers = new Headers(init.headers); const accept = headers.get("accept") ?? ""; const prefer = headers.get("prefer") ?? "";
    const single = accept.includes("vnd.pgrst.object");
    const res = (data, status = 200) => new Response(data == null || status === 204 ? null : JSON.stringify(data), { status, headers: { "content-type": "application/json" } });
    if (!u.pathname.startsWith("/rest/v1/")) return res({ message: "not mocked " + url }, 500);
    const table = u.pathname.split("/")[3];
    if (table === "rpc") { writes.push(["rpc", u.pathname.split("/")[4]]); return res(null); }
    t[table] ??= [];
    const filters = [...u.searchParams].filter(([k]) => !["select", "order", "limit", "on_conflict", "columns", "offset"].includes(k));
    let rows = t[table].filter((r) => filters.every(([k, v]) => cmp(r, k, v)));
    const out = (rs) => {
      const lim = u.searchParams.get("limit"); rs = rs.slice(0, Math.min(lim ? +lim : Infinity, maxRows)); // PostgREST max-rows
      if (single) return rs.length === 1 ? res(rs[0]) : res({ code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned" }, 406);
      return res(rs);
    };
    if (method === "GET" || method === "HEAD") {
      const ord = u.searchParams.get("order");
      if (ord) { const keys = ord.split(",").map((o) => o.split(".")); rows = [...rows].sort((a, b) => { for (const [k, dir] of keys) { if (a[k] === b[k]) continue; return (a[k] > b[k] ? 1 : -1) * (dir === "desc" ? -1 : 1); } return 0; }); }
      const off = +(u.searchParams.get("offset") ?? 0); if (off) rows = rows.slice(off);
      return out(rows);
    }
    const body = init.body ? JSON.parse(init.body) : null; const strip = (o) => { const c = { ...o }; for (const k of ["id", "created_at", "updated_at", "agent_notified_at", "confirmation_sent_at", "spw_confirmation_sent_at", "scheduled_for", "next_email_at", "occurred_at", "last_activity_at", "sent_at", "agent_notify_attempted_at", "updated_at", "claimed_at"]) if (k in c) c[k] = typeof c[k]; return c; };
    if (method === "PATCH") { writes.push(["update", table, strip(body), filters.map((f) => f[0]).join(",")]); rows.forEach((r) => Object.assign(r, body)); return prefer.includes("return=representation") ? out(rows) : res(null, 204); }
    if (method === "POST") {
      const list = Array.isArray(body) ? body : [body]; const made = [];
      for (const b of list) {
        const conflictKey = u.searchParams.get("on_conflict");
        const existing = conflictKey && t[table].find((r) => r[conflictKey] === b[conflictKey]);
        if (table === "leads" && !conflictKey && t.leads.some((r) => r.email.toLowerCase() === String(b.email).toLowerCase())) return res({ code: "23505", message: "duplicate key value violates unique constraint" }, 409);
        if (existing) { Object.assign(existing, b); made.push(existing); writes.push(["upsert", table, strip(b)]); continue; }
        const r = onInsert(table, { id: id(), ...b }); t[table].push(r); made.push(r); writes.push(["insert", table, strip(b)]);
      }
      return prefer.includes("return=representation") ? out(made) : res(null, 201);
    }
    return res({ message: "method " + method }, 500);
  }
  return { t, writes, fetchMock };
}

export const SEED = {
  campaigns: ["seller", "buyer", "both", "investor", "general"].map((slug, i) => ({ id: `c0000000-0000-4000-8000-00000000000${i}`, slug })),
  campaign_steps: [
    ...[1, 2, 3, 4, 5].map((s) => ({ id: `s-seller-${s}`, campaign_id: "c0000000-0000-4000-8000-000000000000", step_number: s, template_id: ["seller-1-welcome", "seller-2-market-deep-dive", "seller-3-pricing-strategy", "seller-4-preparation-tips", "seller-5-consultation"][s - 1], subject_template: `Seller ${s} {town}`, delay_days: [0, 3, 7, 11, 14][s - 1], send_hour: 10 })),
    ...[1, 2, 3, 4, 5].map((s) => ({ id: `s-buyer-${s}`, campaign_id: "c0000000-0000-4000-8000-000000000001", step_number: s, template_id: ["buyer-1-welcome", "buyer-2-neighborhoods", "buyer-3-strategy", "buyer-4-financing", "buyer-5-consultation"][s - 1], subject_template: `Buyer ${s}`, delay_days: [0, 3, 7, 11, 14][s - 1], send_hour: 10 })),
  ],
  zipcode_data: [{ zipcode: "08057", town: "Moorestown", county: "Burlington County", median_sale_price: 727127, median_sale_price_yoy: 3.1, median_dom: 21, inventory: 40, sold_above_list_pct: 52, market_type: "seller", ai_insight: null, nearby_zips: [] }],
  listings: [{ slug: "37-wesley-burlington", status: "active", address: "37 Wesley Ave", town: "Burlington", price: 350000, beds: 3, baths: 2, hero_image: "x.jpg" }],
  leads: [], lead_activity: [], scheduled_emails: [],
};
