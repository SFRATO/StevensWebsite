import { SESClient } from "@aws-sdk/client-ses";
import { makeDb, SEED } from "./pgmock.mjs";

Object.assign(process.env, { SUPABASE_URL: "http://supabase.test", SUPABASE_SERVICE_ROLE_KEY: "svc", AWS_ACCESS_KEY_ID: "a", AWS_SECRET_ACCESS_KEY: "b",
  SES_ACCESS_KEY_ID: "a", SES_SECRET_ACCESS_KEY: "b", LEAD_TOKEN_SECRET: "x".repeat(48), DRIP_AUTO_ENROLL: "true", SITE_URL: "https://stevenfrato.com" });
globalThis.Deno = { env: { get: (k) => process.env[k] } };

let mail = [];
SESClient.prototype.send = async function (cmd) {
  const i = cmd.input;
  mail.push({ to: i.Destination.ToAddresses.join(","), subject: i.Message.Subject.Data, html: i.Message.Body.Html?.Data ?? "", text: i.Message.Body.Text?.Data ?? "" });
  return { MessageId: `m${mail.length}` };
};

await import("./.build/deno-hfs.mjs"); const deno = globalThis.__denoHandler;
const { handleFormSubmission: node } = await import("./.build/node-hfs.mjs");

const req = (p) => new Request("http://x/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(p) });
const norm = (s) => s.replace(/token=[\w.-]+/g, "token=T").replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "UUID").replace(/(Submitted|Received)[^<\n]*/g, "$1 …").replace(/\b(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day, [A-Z][a-z]+ \d+, \d{4}[^<\n]*/g, "DATE");
async function run(impl, steps) {
  const db = makeDb(SEED); globalThis.fetch = db.fetchMock; mail = []; const responses = [];
  for (const s of steps) { if (s.before) s.before(db.t); const r = await impl(req(s.payload)); const b = await r.json(); responses.push([r.status, Object.keys(b).sort().join(","), b.success, b.campaign_slug, b.emails_scheduled, b.welcome_email_sent]); }
  // The immediate welcome email is the one intended difference: Deno sends the hand-written
  // market-report email, Node sends the campaign's step-1 React template. Checked separately below.
  const isWelcome = (m) => /Market Report is Ready$|^(Seller|Buyer) 1\b/.test(m.subject);
  const all = mail.map((m) => ({ ...m, html: norm(m.html), text: norm(m.text) }));
  return { writes: JSON.stringify(db.writes), mail: all.filter((m) => !isWelcome(m)), welcome: all.filter(isWelcome), responses: JSON.stringify(responses) };
}
const base = { email: "Pat.Lee@Gmail.com", name: "pat lee", address: "1 Main St", town: "Moorestown", zipcode: "08057", phone: "609-555-0142", "source-location": "Moorestown" };
const ago = (min) => new Date(Date.now() - min * 60000).toISOString();
const scenarios = {
  "new seller lead, drip on": [{ payload: { ...base, interest: "selling" } }],
  "new buyer from quiz (scored)": [{ payload: { ...base, intent: "buying", timeline: "0-3-months", "budget-range": "400-500k", "pre-approved": "yes", "lead-score": "80", "lead-temperature": "hot" } }],
  "popup step 2 within 30 min (qualify=1)": [{ payload: { ...base } }, { payload: { ...base, qualify: "1", intent: "buying", timeline: "3-6-months" } }],
  "returning lead after 30 min": [{ payload: { ...base } }, { before: (t) => (t.leads[0].created_at = ago(90)), payload: { ...base, phone: "609-555-0199" } }],
  "unsubscribed lead resubmits": [{ payload: { ...base } }, { before: (t) => { t.leads[0].status = "unsubscribed"; t.leads[0].created_at = ago(90); }, payload: { ...base } }],
  "contact form message": [{ payload: { ...base, submission_type: "contact", message: "Can we talk <b>Tuesday</b>?\nThanks", source_path: "/contact/" } }],
  "listing registration (SPW)": [{ payload: { ...base, submission_type: "listing-registration", source_path: "/listings/37-wesley-burlington/", message: "Interested" } }],
};
let failures = 0;
for (const [name, steps] of Object.entries(scenarios)) {
  const a = await run(deno, steps), b = await run(node, steps);
  const same = { writes: a.writes === b.writes, responses: a.responses === b.responses, mailCount: a.mail.length === b.mail.length,
    mail: a.mail.every((m, i) => b.mail[i] && m.to === b.mail[i].to && m.subject === b.mail[i].subject && m.html === b.mail[i].html && m.text === b.mail[i].text) };
  // Welcome: sent in exactly the same cases, to the same person, from the campaign's step-1 template, disclosed.
  const step1 = { "new seller lead, drip on": "Seller 1 Moorestown", "new buyer from quiz (scored)": "Buyer 1" };
  same.welcome = a.welcome.length === b.welcome.length && b.welcome.every((m, i) => m.to === a.welcome[i].to
    && /Real Broker, LLC/.test(m.html) && /Licensed Real Estate Broker/.test(m.text) && !/C99C33/i.test(m.html)
    && (!step1[name] || m.subject === step1[name]));
  const ok = Object.values(same).every(Boolean); if (!ok) failures++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${name.padEnd(42)} writes=${(JSON.parse(a.writes)).length} emails=${a.mail.length}+${a.welcome.length} welcome${ok ? "" : "  " + JSON.stringify(same)}`);
  if (!ok && !same.mail) a.mail.forEach((m, i) => { const o = b.mail[i] ?? {}; for (const k of ["to", "subject", "html", "text"]) if (m[k] !== o[k]) { const j = [...m[k]].findIndex((c, x) => c !== (o[k] ?? "")[x]); console.log(`   mail[${i}].${k} differs at ${j}: deno=${JSON.stringify(m[k].slice(j - 40, j + 60))}\n${" ".repeat(25)}node=${JSON.stringify((o[k] ?? "").slice(j - 40, j + 60))}`); } });
  if (!ok && !same.writes) console.log("   deno:", a.writes.slice(0, 600), "\n   node:", b.writes.slice(0, 600));
  if (!ok && !same.responses) console.log("   deno:", a.responses, "\n   node:", b.responses);
}
console.log(failures ? `\n${failures} scenario(s) differ` : "\nall scenarios identical");
