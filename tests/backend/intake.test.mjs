import { db, sent, reset, post, check, done, disclosed, setSesFail, setRestFail } from "./harness.mjs";
const fn = (f) => import(`./.build/fn/${f}.mjs`).then((m) => m.handler);
const buyer = await fn("buyer-checklist-lead"), seller = await fn("seller-checklist-lead");
const town = await fn("town-matcher-lead"), cash = await fn("cash-offer-lead");
const body = (r) => JSON.parse(r.body);

// ---------------- checklist ----------------
console.log("\n# checklists (INTAKE_IN_NODE unset: rollback path)");
reset(); delete process.env.INTAKE_IN_NODE;
let r = await buyer({ httpMethod: "POST", headers: {}, body: "first_name=Pat&last_name=Lee&email=pat.lee@gmail.com" });
check("forwards to send-buyer-checklist edge function", r.statusCode === 200 && db.edgeCalls[0] === "/functions/v1/send-buyer-checklist" && sent.length === 0);

console.log("\n# checklists (INTAKE_IN_NODE=1)");
process.env.INTAKE_IN_NODE = "1"; reset();
r = await post(buyer, { first_name: "pat", last_name: "LEE", email: "pat.lee@gmail.com", utm_source: "meta", landing_url: "https://www.stevenfrato.com/first-time-buyer-checklist/?x=1" });
const lead = db.leads[0], msg = sent.find((m) => m.to.includes("pat.lee@gmail.com"));
check("200 + lead stored as buying / buyer-checklist with attribution", r.statusCode === 200 && lead?.interest_type === "buying" && lead.submission_type === "buyer-checklist" && lead.utm_source === "meta");
check("typed-in casing fixed for display (pat LEE -> Pat Lee)", lead?.name === "Pat Lee");
check("checklist email has the PDF attached and the disclosure", msg?.attachments === 1 && disclosed(msg) && msg.subject === "Your First-Time Home Buyer Checklist");
check("Steven notified, lead marked notified, activity logged", sent.some((m) => m.subject === "Buyer Checklist: Pat Lee") && lead.agent_notified_at && db.lead_activity[0]?.event_type === "checklist_sent");
r = await post(buyer, { first_name: "Pat", last_name: "Lee", email: "pat.lee@gmail.com" });
check("repeat within 10 minutes: no second email", body(r).alreadySent === true && sent.length === 2);
r = await post(seller, { first_name: "Pat", last_name: "Lee", email: "pat.lee@gmail.com" });
check("seller checklist for an existing lead: sent, lead NOT overwritten", r.statusCode === 200 && db.leads.length === 1 && db.leads[0].interest_type === "buying" && sent.some((m) => m.subject === "Your First-Time Home Seller Checklist"));
reset(); setSesFail((i) => i.RawMessage);
r = await post(buyer, { first_name: "Ana", last_name: "Diaz", email: "ana.diaz@gmail.com" });
check("SES failure on the checklist: 502, but Steven still told (ACTION NEEDED)", r.statusCode === 502 && sent.some((m) => m.subject.startsWith("ACTION NEEDED")));
reset();
r = await post(buyer, { first_name: "Ana", last_name: "Diaz", email: "ana.diaz@gmail.com", "bot-field": "x" });
check("honeypot: 200, nothing stored or sent", r.statusCode === 200 && !db.leads.length && !sent.length);
r = await post(buyer, { first_name: "visit evil.com", last_name: "X", email: "a@gmail.com" });
check("domain-shaped name rejected", r.statusCode === 400);

// ---------------- town matcher ----------------
console.log("\n# town matcher (INTAKE_IN_NODE=1)");
reset();
const tm = { budget: "450-550k", bedrooms: "3", property_type: "detached", current_town: "Philadelphia", current_state: "PA", commute_matters: "yes", commute_destination: "Princeton", commute_frequency: "3-4-days", priorities: "walkable-downtown", timeline: "3-6-months", rent_or_own: "own", needs_to_sell: "yes", first_name: "jo", last_name: "smith", email: "jo.smith@gmail.com", phone: "(609) 496-3331", consent: "1", reason_for_moving: "  closer to my MOM  ", utm_campaign: "tm1" };
r = await post(town, tm);
const tl = db.leads[0];
check("200 + lead stored with E.164 phone and JSONB answers", r.statusCode === 200 && tl?.phone === "+16094963331" && tl.town_matcher?.budget === "450-550k" && tl.submission_type === "town-matcher");
check("Steven notified with LISTING LEAD subject (owns + must sell)", sent.some((m) => m.subject.startsWith("Town Matcher + LISTING LEAD: Jo Smith")));
const conf = sent.find((m) => m.to.includes("jo.smith@gmail.com"));
check("visitor confirmation sent with disclosure; confirmation_sent_at set", conf && disclosed(conf) && tl.confirmation_sent_at);
check("voice of customer stored verbatim (trimmed only)", db.voice_of_customer[0]?.reason_for_moving === "closer to my MOM");
reset(); setRestFail((u, m) => u.pathname.endsWith("/leads") && m === "POST");
r = await post(town, tm);
check("lead write fails: 502 and NO emails sent", r.statusCode === 502 && sent.length === 0);
reset(); setSesFail((i) => i.Destination?.ToAddresses?.includes("jo.smith@gmail.com"));
r = await post(town, tm);
check("confirmation fails: still 200 (lead stored, Steven told)", r.statusCode === 200 && db.leads.length === 1 && sent.length === 1);

// ---------------- cash offer ----------------
console.log("\n# cash offer (INTAKE_IN_NODE=1)");
reset();
const co = { address: "12 Elm St, Bordentown, NJ 08505", street_address: "12 ELM ST", city: "bordentown", zip: "08505", property_type: "single-family", authorized_owner: "yes", timeline: "1-3-months", condition: "good", reason_for_selling: "downsizing", currently_listed: "no", first_name: "Sam", last_name: "Ortiz", email: "sam.ortiz@gmail.com", phone: "6094963332", consent: "1" };
r = await post(cash, co);
const cl = db.leads[0];
check("200 qualified + agent email FIRST, then lead upserted", r.statusCode === 200 && body(r).leadStatus === "qualified" && sent[0]?.to.includes("sf@stevenfrato.com") && sent[0].subject.startsWith("NEW QUALIFIED SELLER LEAD") && cl?.submission_type === "cash-offer");
check("homeowner confirmation with disclosure", sent.some((m) => m.to.includes("sam.ortiz@gmail.com") && disclosed(m)));
r = await post(cash, co);
check("resubmit within 5 min: agent emailed again, confirmation suppressed", r.statusCode === 200 && sent.filter((m) => m.to.includes("sam.ortiz@gmail.com")).length === 1 && db.leads.length === 1);
reset(); setSesFail((i) => !i.Destination?.ToAddresses?.includes("sam.ortiz@gmail.com"));
r = await post(cash, co);
check("agent email fails: 502 (Meta Lead suppressed), nothing stored", r.statusCode === 502 && db.leads.length === 0);
reset();
r = await post(cash, { ...co, currently_listed: "yes" });
check("disqualified: 200 disqualified, no email, nothing stored", r.statusCode === 200 && body(r).leadStatus === "disqualified" && !sent.length && !db.leads.length);
done();
