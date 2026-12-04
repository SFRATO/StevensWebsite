// Unsubscribe and SES events (bounces, complaints, engagement) in Node.
import { createHmac, sign } from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { makeDb, SEED } from "./pgmock.mjs";

Object.assign(process.env, { SUPABASE_URL: "http://supabase.test", SUPABASE_SERVICE_ROLE_KEY: "svc", LEAD_TOKEN_SECRET: "x".repeat(48), URL: "https://stevenfrato.com" });
const { handler: unsubscribe } = await import("./.build/fn/unsubscribe.mjs");
const { handler: sesEvents } = await import("./.build/fn/ses-events.mjs");

let failures = 0;
const check = (label, cond) => { console.log(`${cond ? "PASS" : "FAIL"}  ${label}`); if (!cond) failures++; };
const quiet = async (fn) => { const e = console.error, w = console.warn, l = console.log; console.error = console.warn = console.log = () => {}; try { return await fn(); } finally { console.error = e; console.warn = w; console.log = l; } };

const LEAD = "20000000-0000-4000-8000-000000000001";
const OTHER = "20000000-0000-4000-8000-000000000002";
const seed = () => ({
  ...SEED,
  leads: [
    { id: LEAD, email: "pat@gmail.com", status: "active", next_email_at: "2030-01-01T00:00:00Z" },
    { id: OTHER, email: "sam@gmail.com", status: "active", next_email_at: "2030-01-01T00:00:00Z" },
  ],
  scheduled_emails: [
    { id: "se-sent", lead_id: LEAD, status: "sent", ses_message_id: "drip-1" },
    { id: "se-pend", lead_id: LEAD, status: "pending" },
    { id: "se-other", lead_id: OTHER, status: "pending" },
  ],
  email_events: [],
});
let db;
const fresh = () => { db = makeDb(seed()); globalThis.fetch = (u, i) => (certFetch(u) ?? db.fetchMock(u, i)); };

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "sns-"));
execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", path.join(dir, "k.pem"), "-out", path.join(dir, "c.pem"), "-days", "1", "-subj", "/CN=sns.amazonaws.com"], { stdio: "ignore" });
const KEY = fs.readFileSync(path.join(dir, "k.pem")); const CERT_PEM = fs.readFileSync(path.join(dir, "c.pem"), "utf8");
const CERT_URL = "https://sns.us-east-1.amazonaws.com/SimpleNotificationService-test.pem";
// ---------------------------------------------------------------- unsubscribe
const token = (id) => { const p = Buffer.from(id).toString("base64url"); return `${p}.${createHmac("sha256", process.env.LEAD_TOKEN_SECRET).update(`unsubscribe:${p}`).digest("base64url")}`; };
const get = (t) => quiet(() => unsubscribe({ httpMethod: "GET", queryStringParameters: t == null ? {} : { token: t }, headers: {} }, {}));
const certFetch = (u) => (String(u) === CERT_URL ? Promise.resolve(new Response(CERT_PEM)) : String(u).startsWith("https://sns.") ? Promise.resolve(new Response("ok")) : null);

console.log("\n# unsubscribe");
fresh();
let r = await get(token(LEAD));
const l = db.t.leads[0];
check("signed link: 200, lead unsubscribed, next_email_at cleared", r.statusCode === 200 && l.status === "unsubscribed" && l.unsubscribed_at && l.next_email_at === null);
check("its pending drip emails cancelled, sent ones and other leads untouched",
  db.t.scheduled_emails.find((s) => s.id === "se-pend").status === "failed" && db.t.scheduled_emails.find((s) => s.id === "se-sent").status === "sent" && db.t.scheduled_emails.find((s) => s.id === "se-other").status === "pending");
check("page: brokerage first, no retired gold, not cacheable", r.body.split("<main>")[1].indexOf("Real Broker, LLC") < r.body.split("<main>")[1].indexOf("Steven Frato") && !/C99C33|8A6A12/i.test(r.body) && r.headers["Cache-Control"] === "no-store");
const writes = db.writes.length; r = await get(token(LEAD));
check("second click: 200 'already', no writes", r.statusCode === 200 && /already/.test(r.body) && db.writes.length === writes);
fresh(); r = await get(Buffer.from(`${LEAD}:1700000000000`).toString("base64"));
check("legacy unsigned link from old emails still works", r.statusCode === 200 && db.t.leads[0].status === "unsubscribed");
fresh(); r = await get(token(LEAD).slice(0, -2) + "xx");
check("tampered link: 400, nothing written", r.statusCode === 400 && db.writes.length === 0);
r = await get(null);
check("no token: 400", r.statusCode === 400);
r = await get(token("20000000-0000-4000-8000-00000000dead"));
check("unknown lead: 404", r.statusCode === 404);

// ---------------------------------------------------------------- SES events
const TOPIC = "arn:aws:sns:us-east-1:111111111111:ses-events";
const canonical = (m) => ["Message", "MessageId", "Subject", "SubscribeURL", "Timestamp", "Token", "TopicArn", "Type"].filter((k) => m[k] != null).map((k) => `${k}\n${m[k]}\n`).join("");
const signed = (m, { certUrl = CERT_URL, v = "2" } = {}) => ({ ...m, SignatureVersion: v, SigningCertURL: certUrl, Signature: sign(v === "2" ? "RSA-SHA256" : "RSA-SHA1", Buffer.from(canonical(m)), KEY).toString("base64") });
const note = (event, extra = {}) => signed({ Type: "Notification", MessageId: "n1", TopicArn: TOPIC, Timestamp: new Date().toISOString(), Message: JSON.stringify(event), ...extra });
const post = (msg) => quiet(() => sesEvents({ httpMethod: "POST", headers: {}, body: JSON.stringify(msg) }, {}));
const ev = (type, messageId, body) => ({ eventType: type, mail: { messageId, destination: ["x"] }, ...body });
const ts = new Date().toISOString();
const drip = () => db.t.scheduled_emails.find((s) => s.id === "se-sent");

console.log("\n# SES events: authenticity");
fresh();
const good = note(ev("Bounce", "drip-1", { bounce: { bounceType: "Permanent", bounceSubType: "General", bouncedRecipients: [{ emailAddress: "pat@gmail.com" }], timestamp: ts } }));
check("forged signature: 403, nothing written", (await post({ ...good, Message: good.Message.replace("Permanent", "Permanent ") })).statusCode === 403 && db.writes.length === 0);
check("certificate from a non-AWS host: 403", (await post(signed(JSON.parse(JSON.stringify({ ...good, Signature: undefined })), { certUrl: "https://evil.example/c.pem" }))).statusCode === 403);
process.env.SES_SNS_TOPIC_ARN = "arn:aws:sns:us-east-1:111111111111:other";
check("valid signature from another topic: 403 when the topic is pinned", (await post(good)).statusCode === 403 && db.writes.length === 0);
process.env.SES_SNS_TOPIC_ARN = TOPIC;
check("SignatureVersion 1 (SHA1) also verifies", (await post(note(ev("Send", "drip-1", {}), {}))).statusCode === 200 && (await post(signed({ Type: "Notification", MessageId: "n2", TopicArn: TOPIC, Timestamp: ts, Message: JSON.stringify(ev("Send", "x", {})) }, { v: "1" }))).statusCode === 200);

console.log("\n# SES events: drip email");
fresh();
r = await post(good);
check("permanent bounce: 200, email bounced, lead bounced + next_email_at cleared, pending cancelled",
  r.statusCode === 200 && drip().status === "bounced" && db.t.leads[0].status === "bounced" && db.t.leads[0].next_email_at === null && db.t.scheduled_emails.find((s) => s.id === "se-pend").status === "failed");
check("bounce event recorded against the drip email", db.t.email_events.some((e) => e.event_type === "BOUNCE" && e.scheduled_email_id === "se-sent"));
fresh();
await post(note(ev("Bounce", "drip-1", { bounce: { bounceType: "Transient", bounceSubType: "MailboxFull", bouncedRecipients: [{ emailAddress: "pat@gmail.com" }], timestamp: ts } })));
check("transient bounce: email bounced, lead stays active", drip().status === "bounced" && db.t.leads[0].status === "active");
fresh();
await post(note(ev("Click", "drip-1", { click: { timestamp: ts, link: "https://stevenfrato.com/x" } })));
await post(note(ev("Delivery", "drip-1", { delivery: { timestamp: ts } })));
await post(note(ev("Open", "drip-1", { open: { timestamp: ts } })));
check("late Delivery/Open after a Click do not move the status back", drip().status === "clicked" && db.t.email_events.length === 3);
fresh();
await post(note(ev("Complaint", "drip-1", { complaint: { complaintFeedbackType: "abuse", complainedRecipients: [{ emailAddress: "pat@gmail.com" }], timestamp: ts } })));
check("complaint: email complained, lead unsubscribed, pending cancelled", drip().status === "complained" && db.t.leads[0].status === "unsubscribed" && db.t.scheduled_emails.find((s) => s.id === "se-pend").status === "failed");

console.log("\n# SES events: mail that is not a drip email (checklist, welcome, behaviour)");
fresh();
await post(note(ev("Bounce", "checklist-9", { bounce: { bounceType: "Permanent", bounceSubType: "NoEmail", bouncedRecipients: [{ emailAddress: "Sam@Gmail.com" }], timestamp: ts } })));
check("permanent bounce suppresses the lead found by address (the edge function dropped it)", db.t.leads[1].status === "bounced" && db.t.scheduled_emails.find((s) => s.id === "se-other").status === "failed" && db.t.leads[0].status === "active");
check("and is recorded with no drip email attached", db.t.email_events.some((e) => e.event_type === "BOUNCE" && e.scheduled_email_id === null && e.ses_message_id === "checklist-9"));
fresh();
await post(note(ev("Complaint", "welcome-3", { complaint: { complainedRecipients: [{ emailAddress: "sam@gmail.com" }], timestamp: ts } })));
check("complaint on a welcome email unsubscribes that lead", db.t.leads[1].status === "unsubscribed");
fresh();
await post(note(ev("Delivery", "checklist-9", { delivery: { timestamp: ts } })));
check("engagement on non-drip mail is ignored, as before", db.writes.length === 0);

console.log("\n# SES events: subscription");
fresh();
let fetched = []; const prev = globalThis.fetch; globalThis.fetch = (u, i) => { fetched.push(String(u)); return prev(u, i); };
await post(signed({ Type: "SubscriptionConfirmation", MessageId: "s1", TopicArn: TOPIC, Timestamp: ts, Token: "t", Message: "confirm", SubscribeURL: "https://sns.us-east-1.amazonaws.com/?Action=ConfirmSubscription&Token=t" }));
await post(signed({ Type: "SubscriptionConfirmation", MessageId: "s2", TopicArn: TOPIC, Timestamp: ts, Token: "t", Message: "confirm", SubscribeURL: "https://evil.example/ping" }));
check("confirms AWS SubscribeURLs only", fetched.some((u) => u.includes("ConfirmSubscription")) && !fetched.some((u) => u.includes("evil")));

fs.rmSync(dir, { recursive: true, force: true });
console.log(failures ? `\n${failures} FAILED` : "\nall passed");
process.exitCode = failures ? 1 : 0;
