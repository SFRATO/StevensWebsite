// Weekly series + newsletter (migration 019): enrollment from the intakes, the
// Tuesday scheduler, and every new template through the disclosure gate.
import { db, sent, reset, post, check, done, disclosed } from "./harness.mjs";
const fn = (f) => import(`./.build/fn/${f}.mjs`);
const buyer = (await fn("buyer-checklist-lead")).handler;
const town = (await fn("town-matcher-lead")).handler;
const { default: runDrip } = await fn("process-drip");
const { default: runNewsletter } = await fn("schedule-newsletter");

const SELLER_C = "c-seller", BUYER_C = "c-buyer", NEWS_C = "c-news";
const weekly = (fam) => [1, 2, 3, 4, 5, 6].map((n) => ({ id: `s-${fam}-${n + 1}`, campaign_id: fam === "seller" ? SELLER_C : BUYER_C, step_number: n + 1, template_id: `${fam}weekly-${n}`, delay_days: 7 * n, send_hour: 10 }));
const seed = () => {
  reset();
  db.campaigns.push({ id: SELLER_C, slug: "seller" }, { id: BUYER_C, slug: "buyer" }, { id: NEWS_C, slug: "newsletter" });
  db.campaign_steps.push(
    { id: "s-seller-1", campaign_id: SELLER_C, step_number: 1, template_id: "seller-1-welcome", delay_days: 0, send_hour: 10 },
    { id: "s-buyer-1", campaign_id: BUYER_C, step_number: 1, template_id: "buyer-1-welcome", delay_days: 0, send_hour: 10 },
    ...weekly("seller"), ...weekly("buyer"),
  );
};
const lead = (email, extra = {}) => { const l = { id: `lead-${db.leads.length + 1}`, email, name: "Pat Lee", status: "active", campaign_id: BUYER_C, ...extra }; db.leads.push(l); return l; };
process.env.INTAKE_IN_NODE = "1";

console.log("\n# enrollment");
seed(); delete process.env.DRIP_AUTO_ENROLL; lead("off@gmail.com");
await post(buyer, { first_name: "Pat", last_name: "Lee", email: "off@gmail.com" });
check("DRIP_AUTO_ENROLL off: checklist still sent, nothing scheduled", sent.some((m) => m.attachments === 1) && db.scheduled_emails.length === 0);

process.env.DRIP_AUTO_ENROLL = "true";
seed(); const l1 = lead("pat.lee@gmail.com");
const before = Date.now();
let r = await post(buyer, { first_name: "Pat", last_name: "Lee", email: "pat.lee@gmail.com" });
const rows = db.scheduled_emails.filter((s) => s.lead_id === l1.id);
const days = rows.map((s) => Math.round((new Date(s.scheduled_for) - before) / 86400000));
check("checklist lead: 200 and 6 weekly rows (welcome step skipped)", r.statusCode === 200 && rows.length === 6 && !rows.some((s) => s.campaign_step_id === "s-buyer-1"));
check(`rows land ~weekly: ${days.join(",")}`, days.every((d, i) => Math.abs(d - 7 * (i + 1)) <= 1));
check("rows at 10 am Eastern (15:00 UTC), pending", rows.every((s) => new Date(s.scheduled_for).getUTCHours() === 15 && s.status === "pending"));
check("next_email_at set to week 1", l1.next_email_at === rows[0].scheduled_for);
db.lead_activity.length = 0; // past the resend cooldown
await post(buyer, { first_name: "Pat", last_name: "Lee", email: "pat.lee@gmail.com" });
check("second submission: not enrolled twice", db.scheduled_emails.length === 6);

seed(); lead("gone@gmail.com", { status: "unsubscribed" });
await post(buyer, { first_name: "Pat", last_name: "Lee", email: "gone@gmail.com" });
check("unsubscribed lead: never enrolled", db.scheduled_emails.length === 0);

seed(); const tm = lead("mover@gmail.com");
r = await post(town, { budget: "450-550k", bedrooms: "3", property_type: "detached", current_town: "Philadelphia", current_state: "PA", commute_matters: "yes", commute_destination: "Princeton", commute_frequency: "3-4-days", priorities: "walkable-downtown", timeline: "3-6-months", rent_or_own: "own", needs_to_sell: "yes", first_name: "sam", last_name: "ortiz", email: "mover@gmail.com", phone: "(609) 496-3331", consent: "1" });
check(`town matcher lead enrolled (${r.statusCode})`, db.scheduled_emails.filter((s) => s.lead_id === tm.id).length === 6);

console.log("\n# newsletter scheduler");
const issues = () => [1, 2, 3, 4, 5].map((n) => ({ id: `n-${n}`, campaign_id: NEWS_C, step_number: n, template_id: `newsletter-${n}`, subject_template: `Issue ${n}`, broadcast_at: n === 1 ? "2026-01-01" : null }));
seed(); db.campaign_steps.push(...issues()); delete process.env.DRIP_NODE_TRACKS;
globalThis.rpcHandler = (f) => (f === "queue_newsletter_issue" ? 12 : null);
await runNewsletter();
check("newsletter not in DRIP_NODE_TRACKS: does nothing", db.rpc.length === 0);
process.env.DRIP_NODE_TRACKS = "sellerweekly,buyerweekly,newsletter";
await runNewsletter();
check("queues the lowest unsent issue (skips one already broadcast)", db.rpc.length === 1 && db.rpc[0].body.p_step_id === "n-2" && sent.length === 0);
seed(); db.campaign_steps.push(...issues().slice(0, 3)); await runNewsletter();
check("2 or fewer left after this one: Steven warned", sent.some((m) => /Newsletter: 1 issue left/.test(m.subject)));
seed(); db.campaign_steps.push(...issues().slice(0, 1)); await runNewsletter();
check("none left: nothing queued, Steven told the week is skipped", db.rpc.length === 0 && sent.some((m) => /skipped/.test(m.subject)));

console.log("\n# templates");
const ids = ["sellerweekly-1-worth","sellerweekly-2-prep","sellerweekly-3-timeline","sellerweekly-4-net","sellerweekly-5-agent","sellerweekly-6-call","buyerweekly-1-budget","buyerweekly-2-preapproval","buyerweekly-3-timeline","buyerweekly-4-offers","buyerweekly-5-programs","buyerweekly-6-call","newsletter-1-snapshot","newsletter-2-renovate","newsletter-3-snapshot","newsletter-4-taxes","newsletter-5-snapshot","newsletter-6-rent-vs-buy","newsletter-7-snapshot","newsletter-8-next-year"];
reset(); process.env.DRIP_NODE_TRACKS = "sellerweekly,buyerweekly,newsletter";
db.scheduled_emails = ids.map((t, i) => ({ id: `aaaaaaaa-aaaa-4aaa-8aaa-${String(i).padStart(12, "0")}`, attempts: 1, max_attempts: 3,
  lead: { id: `lead-${i}`, email: `r${i}@gmail.com`, name: "pat lee", address: null, town: null, zipcode: null, county: null, status: "active" },
  campaign_step: { template_id: t, subject_template: `Subject ${t}` } }));
let first = true; globalThis.rpcHandler = (f) => (f === "claim_due_emails" ? (first ? ((first = false), db.scheduled_emails.map((s) => s.id)) : []) : null);
const t0 = Date.now(); await runDrip();
const all = sent.filter((m) => /^r\d+@/.test(m.to[0]));
check(`all ${ids.length} new templates sent (${all.length}) with the disclosure + unsubscribe link`, all.length === ids.length && all.every((m) => disclosed(m) && /unsubscribe\?token=/.test(m.html)));
check("greets by first name, no unfilled placeholders", all.every((m) => /Hi Pat,/.test(m.text) && !/\{town\}|undefined|NaN/.test(m.html)));
check("every email has the call, Gmail and Instagram icon links", all.every((m) => /href="tel:\+16094963330"/.test(m.html) && /href="mailto:sf@stevenfrato\.com/.test(m.html) && /href="https:\/\/www\.instagram\.com\/steven_frato_realestate\/"/.test(m.html) && /app-phone\.png/.test(m.html) && /app-gmail\.png/.test(m.html) && /app-instagram\.png/.test(m.html)));
check("labelled phone number still written out (N.J.A.C. 11:5-6.1(d))", all.every((m) => /Cell \(609\) 496-3330/.test(m.text)));
const counties = (await import("../../data/processed/counties.json", { with: { type: "json" } })).default;
const price = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(counties[0].median_sale_price);
check(`snapshot issues show bundled county figures (${price})`, all.filter((m) => /Subject newsletter-\d-snapshot/.test(m.subject)).every((m) => m.html.includes(price)));
done();
