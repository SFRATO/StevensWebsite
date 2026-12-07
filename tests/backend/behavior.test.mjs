// Behaviour triggers: the Deno edge function and the Node port, run against the same
// in-memory database. Who gets which trigger must match; the known fixes are checked separately.
import { SESClient } from "@aws-sdk/client-ses";
import { makeDb, SEED } from "./pgmock.mjs";

Object.assign(process.env, { SUPABASE_URL: "http://supabase.test", SUPABASE_SERVICE_ROLE_KEY: "svc", AWS_ACCESS_KEY_ID: "a", AWS_SECRET_ACCESS_KEY: "b",
  SES_ACCESS_KEY_ID: "a", SES_SECRET_ACCESS_KEY: "b", LEAD_TOKEN_SECRET: "x".repeat(48), SES_RATE_LIMIT_MS: "0", SITE_URL: "https://stevenfrato.com", URL: "https://stevenfrato.com" });
globalThis.Deno = { env: { get: (k) => process.env[k] } };

let mail = [];
SESClient.prototype.send = async function (cmd) {
  const i = cmd.input;
  mail.push({ to: i.Destination.ToAddresses.join(","), subject: i.Message.Subject.Data, html: i.Message.Body.Html?.Data ?? "", text: i.Message.Body.Text?.Data ?? "" });
  return { MessageId: `m${mail.length}` };
};

await import("./.build/deno-sbt.mjs"); const deno = () => globalThis.__denoHandler(new Request("http://x/", { method: "POST", body: "{}" }));
const { runBehaviorTriggers, evaluate } = await import("./.build/node-behavior.mjs");
const node = () => runBehaviorTriggers(Date.now() + 25_000);

let failures = 0;
const check = (label, cond) => { console.log(`${cond ? "PASS" : "FAIL"}  ${label}`); if (!cond) failures++; };

const hoursAgo = (h) => new Date(Date.now() - h * 3600_000).toISOString();
const daysAgo = (d) => hoursAgo(d * 24);
const today = new Date(); today.setUTCHours(12, 0, 0, 0);
const uuid = (n) => `10000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const lead = (n, extra = {}) => ({ id: uuid(n), email: `lead${n}@gmail.com`, name: `Lead ${n}`, status: "active", town: "Burlington", zipcode: "08016", lead_temperature: "warm", ...extra });
const view = (n, path, at, extra = {}) => ({ id: `a-${n}-${at}-${path}`, lead_id: uuid(n), event_type: "page_view", path, town: null, zipcode: null, metadata: null, occurred_at: at, ...extra });
const moorestown = { town: "Moorestown", zipcode: "08057" };

const TRIGGERS = [
  { slug: "town_repeat", template_id: "behavior-town-repeat", subject_template: "Still watching {{town}}?", cooldown_days: 30, notify_agent_only: false, is_active: true },
  { slug: "tool_completed", template_id: "behavior-tool-followup", subject_template: "Your {{tool_name}} results", cooldown_days: 21, notify_agent_only: false, is_active: true },
  { slug: "high_intent_return", template_id: "behavior-high-intent", subject_template: "Hot lead activity: {{name}}", cooldown_days: 7, notify_agent_only: true, is_active: true },
  { slug: "dormant_return", template_id: "behavior-dormant-return", subject_template: "What has changed in {{town}} since you last looked", cooldown_days: 60, notify_agent_only: false, is_active: true },
];

const seed = (extra = {}) => ({
  ...SEED,
  behavior_triggers: TRIGGERS,
  leads: [
    lead(1), lead(2), lead(3), lead(5), lead(6), lead(7, { status: "unsubscribed" }), lead(8),
  ],
  lead_activity: [
    // 1: five views in 48h -> agent alert
    ...[1, 2, 3, 4, 5].map((h) => view(1, `/market/burlington-county/page-${h}/`, hoursAgo(h))),
    // 2: ran a calculator -> tool follow-up
    view(2, "/tools/proceeds-calculator/", daysAgo(3), { event_type: "tool_use", ...moorestown }),
    // 3: same town three times in a fortnight -> town repeat
    ...[3, 4, 5].map((d) => view(3, "/market/burlington-county/moorestown/", daysAgo(d), moorestown)),
    // 5: had a different behaviour email 2 days ago; no weekly limit any more, so this one goes
    ...[3, 4, 5].map((d) => view(5, "/market/burlington-county/moorestown/", daysAgo(d), moorestown)),
    // 6: would match, but the drip has an email today (rule 3)
    ...[3, 4, 5].map((d) => view(6, "/market/burlington-county/moorestown/", daysAgo(d), moorestown)),
    // 7: unsubscribed (rule 1)
    ...[1, 2, 3, 4, 5].map((h) => view(7, `/market/x-${h}/`, hoursAgo(h))),
    // 8: town repeat for Moorestown, already sent one 10 days ago (rule 4: 30-day cooldown)
    ...[3, 4, 5].map((d) => view(8, "/market/burlington-county/moorestown/", daysAgo(d), moorestown)),
  ],
  behavior_sends: [
    { id: "bs-5", lead_id: uuid(5), trigger_slug: "tool_completed", subject_key: "/x/", sent_at: daysAgo(2) },
    { id: "bs-8", lead_id: uuid(8), trigger_slug: "town_repeat", subject_key: "Moorestown", sent_at: daysAgo(10) },
  ],
  scheduled_emails: [{ id: "se-6", lead_id: uuid(6), status: "pending", scheduled_for: today.toISOString() }],
  ...extra,
});

async function run(impl, s, opts) {
  const db = makeDb(s, opts); globalThis.fetch = db.fetchMock; mail = [];
  await impl();
  const sends = db.t.behavior_sends.filter((r) => !String(r.id).startsWith("bs-")).map((r) => `${r.lead_id.slice(-2)}:${r.trigger_slug}:${r.subject_key}`).sort();
  return { sends, mail: [...mail] };
}

console.log("\n# parity: who gets which trigger");
const a = await run(deno, seed()), b = await run(node, seed());
console.log(`   deno: ${a.sends.join("  ")}\n   node: ${b.sends.join("  ")}`);
check("same leads, same triggers, same subject keys", JSON.stringify(a.sends) === JSON.stringify(b.sends) && a.sends.length === 4);
check("same recipients", JSON.stringify(a.mail.map((m) => m.to).sort()) === JSON.stringify(b.mail.map((m) => m.to).sort().map((t) => (t.includes("lead") ? t : "sf@stevenfrato.com"))));
check("same subjects", JSON.stringify(a.mail.map((m) => m.subject).sort()) === JSON.stringify(b.mail.map((m) => m.subject).sort()));

console.log("\n# Node emails");
const leadMail = b.mail.filter((m) => m.to.startsWith("lead"));
const has = (re) => leadMail.every((m) => re.test(m.html) && re.test(m.text));
check("lead emails carry the disclosure in both parts", has(/Real Broker, LLC/i) && has(/Licensed Real Estate Broker/i));
check("brokerage is the headline, not Steven", leadMail.every((m) => m.html.indexOf("Real Broker, LLC") < m.html.indexOf("Steven Frato")));
check("phone labelled Cell; no retired gold", leadMail.every((m) => !/C99C33|8A6A12/i.test(m.html)) && leadMail.filter((m) => m.html.includes("496-3330")).every((m) => /Cell\s*(<!-- -->\s*)*\(609\) 496-3330/.test(m.html)));
const townMail = leadMail.find((m) => m.subject === "Still watching Moorestown?");
const z = (await import("../../data/processed/zipcodes.json", { with: { type: "json" } })).default.find((x) => x.zipcode === "08057");
const price = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(z.median_sale_price);
check(`figures from the bundled data (${price}), link to a real town page`, townMail?.html.includes(price) && townMail.html.includes("/market/burlington-county/moorestown/"));
check("each lead email has a working unsubscribe link", leadMail.every((m) => /unsubscribe\?token=[\w-]+\.[\w-]+/.test(m.html)));

console.log("\n# fixes");
const opened = seed({ scheduled_emails: [{ id: "se-6", lead_id: uuid(6), status: "opened", scheduled_for: today.toISOString() }] });
const ad = await run(deno, opened), bd = await run(node, opened);
check("drip email opened today still blocks a behaviour email (edge function sent one)", ad.sends.some((s) => s.startsWith("06:")) && !bd.sends.some((s) => s.startsWith("06:")));
const noisy = seed();
for (let i = 0; i < 1100; i++) noisy.lead_activity.unshift(view(9, `/n/${i}/`, daysAgo(20 + (i % 5) / 10)));
noisy.leads.push(lead(9, { status: "unsubscribed" }));
const an = await run(deno, noisy, { maxRows: 1000 }), bn = await run(node, noisy, { maxRows: 1000 });
check(`over 1,000 activity rows: Node still finds every lead (edge function found ${an.sends.length} of 4, Node ${bn.sends.length})`, bn.sends.length === 4 && an.sends.length < 4);

console.log("\n# suppression (Node)");
const town3 = (n, ago = [3, 4, 5]) => ago.map((d) => view(n, "/market/burlington-county/moorestown/", daysAgo(d), moorestown));
const hot = (n) => [1, 2, 3, 4, 5].map((h) => view(n, `/market/burlington-county/p${h}/`, hoursAgo(h)));
const only = (leads, activity, extra = {}) => seed({ leads, lead_activity: activity, behavior_sends: [], scheduled_emails: [], ...extra });
let r = await run(node, only([lead(30)], town3(30), { behavior_sends: [{ id: "bs-x", lead_id: uuid(30), trigger_slug: "tool_completed", subject_key: "/t/", sent_at: hoursAgo(0.5) }] }));
check("a lead already emailed a behaviour email today gets no second one", r.sends.length === 0);
r = await run(node, only([lead(31)], town3(31), { behavior_sends: [{ id: "bs-x", lead_id: uuid(31), trigger_slug: "high_intent_return", subject_key: "", sent_at: hoursAgo(0.5) }] }));
check("an alert to Steven today does not count against the lead", r.sends.join() === "31:town_repeat:Moorestown");
const fall = only([lead(32)], [...hot(32), ...town3(32)], { behavior_sends: [{ id: "bs-x", lead_id: uuid(32), trigger_slug: "high_intent_return", subject_key: "", sent_at: daysAgo(2) }] });
const fd = await run(deno, fall), fn = await run(node, fall);
check("alert still cooling down: falls through to the lead's own follow-up (edge function sent nothing)", fn.sends.join() === "32:town_repeat:Moorestown" && fd.sends.length === 0);
const dripDay = only([lead(33)], hot(33), { scheduled_emails: [{ id: "se-33", lead_id: uuid(33), status: "sent", scheduled_for: today.toISOString() }] });
r = await run(node, dripDay);
check("a drip email today holds back lead mail but not the alert to Steven", r.sends.join() === "33:high_intent_return:" && r.mail.every((m) => !m.to.startsWith("lead")));

console.log("\n# dormant return");
const back = (n, prevDays, returnDays) => [view(n, "/market/old/", daysAgo(prevDays)), ...[0, 0.01].map((x) => view(n, "/market/burlington-county/moorestown/", daysAgo(returnDays - x), moorestown)), view(n, "/areas/", daysAgo(returnDays - 0.02))];
const dorm = only([lead(40), lead(41), lead(42), lead(43)], [
  ...back(40, 75, 2),                                                   // away 73 days, back 2 days ago: fires
  ...back(41, 75, 2), view(41, "/market/mid/", daysAgo(12)),            // also visited 12 days ago: not dormant
  ...back(42, 75, 10),                                                  // came back 10 days ago: too long ago
  ...[0, 0.01].map((x) => view(43, "/market/new/", daysAgo(2 - x))),    // brand-new lead, no earlier visit
]);
const dd = await run(deno, dorm), dn = await run(node, dorm);
check("away 30+ days, back with several page views: dormant fires (edge function: never)", dn.sends.join() === `40:dormant_return:return:${daysAgo(2).slice(0, 10)}` && dd.sends.length === 0);
const dm = dn.mail.find((m) => m.to === "lead40@gmail.com");
check("dormant email: town in subject, disclosed, unsubscribe link", dm?.subject === "What has changed in Moorestown since you last looked" && /Real Broker, LLC/.test(dm.text) && /unsubscribe\?token=/.test(dm.html));
check("not for a lead seen within 30 days, a return over a week old, or a new lead", !dn.sends.some((x) => /^4[123]:/.test(x)));
r = await run(node, { ...dorm, behavior_sends: [{ id: "bs-x", lead_id: uuid(40), trigger_slug: "dormant_return", subject_key: `return:${daysAgo(2).slice(0, 10)}`, sent_at: daysAgo(1) }] });
check("one dormant email per return, not one per run", r.sends.length === 0);

console.log("\n# evaluate");
const rules = new Map(TRIGGERS.map((t) => [t.slug, t]));
const L = lead(20);
check("home-value page view alone is high intent", evaluate(L, [view(20, "/home-value/moorestown/", hoursAgo(1))], rules)?.rule.slug === "high_intent_return");
check("no activity, no match", evaluate(L, [], rules) === null);

console.log(failures ? `\n${failures} FAILED` : "\nall passed");
process.exitCode = failures ? 1 : 0;
