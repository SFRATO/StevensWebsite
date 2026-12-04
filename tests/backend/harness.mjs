// Runs the bundled Netlify functions against an in-memory Supabase (PostgREST/RPC/Storage over fetch)
// and a fake SES. Nothing leaves this machine except DNS MX lookups made by the email checker.
import { SESClient } from "@aws-sdk/client-ses";

process.env.SUPABASE_URL = "http://supabase.test";
process.env.SUPABASE_SERVICE_ROLE_KEY = "svc";
process.env.SES_ACCESS_KEY_ID = "AKIA_TEST";
process.env.SES_SECRET_ACCESS_KEY = "secret";
process.env.LEAD_TOKEN_SECRET = "x".repeat(48);
process.env.URL = "https://www.stevenfrato.com";
process.env.SES_RATE_LIMIT_MS = "0";

export const db = { leads: [], lead_activity: [], voice_of_customer: [], rpc: [], edgeCalls: [], campaigns: [], campaign_steps: [], scheduled_emails: [] };
export const sent = [];
export let sesFail = () => false;
export const setSesFail = (f) => (sesFail = f);
export let restFail = () => false;
export const setRestFail = (f) => (restFail = f);
export const reset = () => { for (const k of Object.keys(db)) db[k].length = 0; sent.length = 0; sesFail = () => false; restFail = () => false; };

SESClient.prototype.send = async function (cmd) {
  const name = cmd.constructor.name; const i = cmd.input;
  if (sesFail(i)) throw new Error("SES throttled (test)");
  let html = "", text = "", subject = "", to = [], attachments = 0;
  if (name === "SendRawEmailCommand") {
    const raw = Buffer.from(i.RawMessage.Data).toString("utf-8");
    to = [raw.match(/^To: (.*)$/m)[1]];
    subject = Buffer.from(raw.match(/^Subject: =\?UTF-8\?B\?(.*)\?=$/m)[1], "base64").toString();
    const parts = raw.split(/\r\n--/);
    const body = (type) => { const p = parts.find((x) => x.includes(`Content-Type: ${type}`)); return p ? Buffer.from(p.split("\r\n\r\n")[1].replace(/\r\n/g, ""), "base64").toString() : ""; };
    text = body("text/plain"); html = body("text/html"); attachments = parts.filter((x) => x.includes("Content-Disposition: attachment")).length;
  } else {
    to = i.Destination.ToAddresses; subject = i.Message.Subject.Data; html = i.Message.Body.Html?.Data ?? ""; text = i.Message.Body.Text.Data;
  }
  sent.push({ kind: name, to, subject, html, text, attachments, source: i.Source });
  return { MessageId: `msg-${sent.length}` };
};

let nextId = 1;
const uuid = () => `00000000-0000-4000-8000-${String(nextId++).padStart(12, "0")}`;
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(url); const method = init.method ?? "GET"; const body = init.body ? JSON.parse(init.body) : null;
  const ok = (data, status = 200) => new Response(data === null || status === 204 ? null : JSON.stringify(data), { status });
  if (u.pathname.startsWith("/functions/v1/")) { db.edgeCalls.push(u.pathname); return ok({ success: true }); }
  if (u.pathname.startsWith("/storage/v1/object/")) return new Response(Buffer.from("%PDF-1.7 fake checklist"), { status: 200 });
  if (restFail(u, method)) return ok({ message: "boom", code: "XX000" }, 500);
  const [, , , table] = u.pathname.split("/");
  if (table === "rpc") { const fn = u.pathname.split("/")[4]; db.rpc.push({ fn, body }); return ok(globalThis.rpcHandler?.(fn, body) ?? null); }
  const rows = db[table];
  const filters = [...u.searchParams].filter(([k]) => !["select", "on_conflict", "limit", "order"].includes(k));
  const match = (r) => filters.every(([k, v]) => {
    const [op, ...rest] = v.split("."); const val = rest.join(".");
    if (op === "eq") return String(r[k]) === val; if (op === "gte") return r[k] >= val; if (op === "lte") return r[k] <= val;
    if (op === "gt") return Number(r[k]) > Number(val); if (op === "is") return val === "null" ? r[k] == null : true; return true;
  });
  if (method === "GET") return ok(rows.filter(match));
  if (method === "PATCH") { rows.filter(match).forEach((r) => Object.assign(r, body)); return ok(null, 204); }
  if (method === "POST") {
    const conflict = u.searchParams.get("on_conflict");
    if (table === "leads") {
      const existing = rows.find((r) => r.email === body.email);
      if (existing && !conflict) return ok({ code: "23505", message: "duplicate key" }, 409);
      if (existing && conflict) { Object.assign(existing, body); return ok([existing], 201); }
    }
    const made = (Array.isArray(body) ? body : [body]).map((b) => ({ id: uuid(), occurred_at: new Date().toISOString(), ...b }));
    rows.push(...made); return ok(made, 201);
  }
  return ok({ message: `unhandled ${method} ${url}` }, 500);
};

export const post = (handler, fields) => handler({ httpMethod: "POST", headers: { "x-nf-client-connection-ip": `10.0.0.${Math.floor(Math.random() * 250)}` }, body: new URLSearchParams(fields).toString() }, {});
export const disclosed = (m) => /Real Broker, LLC/i.test(m.html) && /Licensed Real Estate Broker/i.test(m.html) && /Real Broker, LLC/i.test(m.text) && /Licensed Real Estate Broker/i.test(m.text);
let failures = 0;
export const check = (label, cond) => { console.log(`${cond ? "PASS" : "FAIL"}  ${label}`); if (!cond) failures++; };
export const done = () => { console.log(failures ? `\n${failures} FAILED` : "\nall passed"); process.exitCode = failures ? 1 : 0; };
