import { db, sent, reset, check, done, disclosed, setSesFail } from "./harness.mjs";
const { default: runDrip } = await import("./.build/fn/process-drip.mjs");
const ids = ["11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222", "33333333-3333-4333-8333-333333333333"];
const mk = (id, template_id, subject_template, lead, attempts = 1) => ({ id, attempts, max_attempts: 3,
  lead: { id: `lead-${id.slice(0, 4)}`, email: `${id.slice(0, 4)}@gmail.com`, name: "Pat Lee", address: "1 Main St", town: "Moorestown", zipcode: "08057", county: "Burlington County", status: "active", ...lead },
  campaign_step: { template_id, subject_template } });
const setup = (rows) => { reset(); db.scheduled_emails = rows; let first = true;
  globalThis.rpcHandler = (fn, body) => { if (fn === "claim_due_emails") { if (!first) return []; first = false; return rows.map((r) => r.id); } return null; }; };

console.log("\n# off by default");
setup([mk(ids[0], "seller-2-market-deep-dive", "What {town}'s Market Data Means for You", {})]);
delete process.env.DRIP_NODE_TRACKS; delete process.env.DRIP_SHADOW;
await runDrip();
check("neither DRIP_NODE_TRACKS nor DRIP_SHADOW: does nothing", db.rpc.length === 0 && sent.length === 0);

console.log("\n# send mode, seller track");
process.env.DRIP_NODE_TRACKS = "seller";
setup([
  mk(ids[0], "seller-2-market-deep-dive", "What {town}'s Market Data Means for You", {}),
  mk(ids[1], "seller-3-pricing-strategy", "How to Price Your Home in Today's {town} Market", { status: "unsubscribed" }),
  mk(ids[2], "seller-5-consultation", "Ready to talk, {name}?", { town: null, zipcode: "99999", county: null }),
]);
await runDrip();
const claim = db.rpc.find((c) => c.fn === "claim_due_emails");
check("claims only its own tracks", JSON.stringify(claim.body.p_tracks) === '["seller"]');
const m0 = sent.find((m) => m.to.includes(`${ids[0].slice(0, 4)}@gmail.com`));
check("subject from campaign_steps, filled with the town", m0?.subject === "What Moorestown's Market Data Means for You");
check("React template sent with disclosure + unsubscribe link", m0 && disclosed(m0) && /unsubscribe\?token=/.test(m0.html));
const z = (await import("../../data/processed/zipcodes.json", { with: { type: "json" } })).default.find((x) => x.zipcode === "08057");
const price = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(z.median_sale_price);
check(`market figure comes from the bundled data (${price} for 08057)`, m0?.html.includes(price));
check("no sample figures leak into a real email", !/\$385,000|\+4\.2%|08016/.test(sent.map((m) => m.html).join("")));
check("unsubscribed lead: not emailed, marked failed (final)", !sent.some((m) => m.to.includes(`${ids[1].slice(0, 4)}@gmail.com`)) && db.rpc.some((c) => c.fn === "mark_email_failed" && c.body.p_id === ids[1] && c.body.p_final === true));
const m2 = sent.find((m) => m.to.includes(`${ids[2].slice(0, 4)}@gmail.com`));
check("lead with no town and unknown ZIP: still sends, no invented figures", m2 && disclosed(m2) && !/\$\d{3},\d{3}/.test(m2.html));
check("each sent email recorded with its SES id", db.rpc.filter((c) => c.fn === "mark_email_sent").length === 2 && db.rpc.every((c) => c.fn !== "mark_email_sent" || /^msg-/.test(c.body.p_message_id)));

console.log("\n# SES failure");
setup([mk(ids[0], "seller-2-market-deep-dive", "x", {}, 1)]); setSesFail(() => true);
await runDrip();
check("attempt 1 of 3 fails: back to pending (retry)", db.rpc.some((c) => c.fn === "mark_email_failed" && c.body.p_final === false));
setup([mk(ids[0], "seller-2-market-deep-dive", "x", {}, 3)]); setSesFail(() => true);
await runDrip();
check("attempt 3 of 3 fails: failed (final)", db.rpc.some((c) => c.fn === "mark_email_failed" && c.body.p_final === true));

console.log("\n# bookkeeping failure after a successful send");
setup([mk(ids[0], "seller-2-market-deep-dive", "x", {})]);
const orig = globalThis.rpcHandler; globalThis.rpcHandler = (fn, b) => { if (fn === "mark_email_sent") throw new Error("db down"); return orig(fn, b); };
const realFetch = globalThis.fetch; globalThis.fetch = async (u, i) => (String(u).includes("/rpc/mark_email_sent") ? new Response('{"message":"db down"}', { status: 500 }) : realFetch(u, i));
await runDrip(); globalThis.fetch = realFetch;
check("email sent once and NOT put back for retry", sent.length === 1 && !db.rpc.some((c) => c.fn === "mark_email_failed"));

console.log("\n# shadow mode");
delete process.env.DRIP_NODE_TRACKS; process.env.DRIP_SHADOW = "1";
setup(["seller-1-welcome","seller-2-market-deep-dive","seller-3-pricing-strategy","seller-4-preparation-tips","seller-5-consultation","both-1-welcome","both-2-timing","both-3-value","both-4-search","both-5-coordination","both-6-consultation","buyer-1-welcome","buyer-2-neighborhoods","buyer-3-strategy","buyer-4-financing","buyer-5-consultation","general-1-welcome","general-2-overview","general-3-services","general-4-available","investor-1-welcome","investor-2-roi","investor-3-opportunities","investor-4-tax","investor-5-consultation"].map((t, i) => ({ ...mk(`aaaaaaaa-aaaa-4aaa-8aaa-${String(i).padStart(12, "0")}`, t, "Subject {town}", {}), status: "pending", scheduled_for: "2000-01-01T00:00:00Z" })));
const logs = []; const log = console.log; console.log = (...a) => logs.push(a.join(" "));
await runDrip(); console.log = log;
const summary = JSON.parse(logs.find((l) => l.includes('"mode":"shadow"')).replace("[process-drip] ", ""));
check(`shadow renders all 25 live templates through the gate (${summary.rendered}/${summary.due}), sends nothing, claims nothing`, summary.rendered === 25 && summary.failures.length === 0 && sent.length === 0 && !db.rpc.length);
done();
