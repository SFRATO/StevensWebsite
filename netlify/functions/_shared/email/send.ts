/**
 * The one way to send email from the Node runtime.
 *
 * Every lead-facing message is advertising under N.J.A.C. 11:5-6.1 ("all
 * electronic media including E-mail"), so `audience: "lead"` messages are
 * checked for the disclosure before they reach SES and refused without it. The
 * React Email Footer supplies the disclosure; this check is what stops a
 * template that forgets the Footer from ever sending.
 *
 * Internal alerts to Steven (`audience: "agent"`) are not advertising and are
 * not checked.
 */
import { randomUUID } from "node:crypto";
import { SESClient, SendEmailCommand, SendRawEmailCommand } from "@aws-sdk/client-ses";
import {
  AGENT_NAME,
  BROKERAGE_DESCRIPTOR,
  BROKERAGE_NAME,
  EMAIL as AGENT_EMAIL,
} from "../../../../src/data/contact";

export interface Attachment {
  filename: string;
  contentType: string;
  data: Uint8Array;
}

export interface OutgoingEmail {
  to: string | string[];
  subject: string;
  /** Optional only for agent alerts; lead mail must have both parts. */
  html?: string;
  text: string;
  audience: "lead" | "agent";
  /** Display name for From. Defaults to Steven's name. */
  fromName?: string;
  /** Defaults to Steven's address. */
  replyTo?: string;
  attachments?: Attachment[];
}

export class ComplianceError extends Error {}

export function assertDisclosed(email: { html?: string; text: string }): void {
  for (const [part, body] of [["html", email.html ?? ""], ["text", email.text]] as const) {
    // Case-insensitive: "REAL BROKER, LLC" in a plain-text sign-off is the same name.
    const haystack = body.toLowerCase();
    for (const required of [BROKERAGE_NAME, BROKERAGE_DESCRIPTOR, AGENT_NAME]) {
      if (!haystack.includes(required.toLowerCase())) {
        throw new ComplianceError(
          `Refusing to send: ${part} part lacks "${required}" (N.J.A.C. 11:5-6.1)`,
        );
      }
    }
  }
  // (b)1: the brokerage must be more prominent, so the salesperson's name can
  // never be the headline.
  if (new RegExp(`<h1[^>]*>\\s*${AGENT_NAME}\\s*</h1>`, "i").test(email.html ?? "")) {
    throw new ComplianceError("Refusing to send: the salesperson's name is the headline (N.J.A.C. 11:5-6.1(b)1)");
  }
}

/*
 * Credentials come from SES_ACCESS_KEY_ID / SES_SECRET_ACCESS_KEY / SES_REGION.
 * Netlify reserves the AWS_* names (functions run on Lambda, which sets its own
 * AWS_ACCESS_KEY_ID for Netlify's account), so they cannot be set in the Netlify
 * UI, and the SDK's default credential chain would silently pick up the wrong
 * account. That reservation is why mail was sent only from Supabase until now.
 * Credentials are therefore always passed explicitly.
 */
let client: SESClient | null = null;
function ses(): SESClient {
  const accessKeyId = process.env.SES_ACCESS_KEY_ID;
  const secretAccessKey = process.env.SES_SECRET_ACCESS_KEY;
  if (!accessKeyId || !secretAccessKey) {
    throw new Error("SES_ACCESS_KEY_ID / SES_SECRET_ACCESS_KEY are not set in this environment");
  }
  client ??= new SESClient({
    region: process.env.SES_REGION || "us-east-1",
    credentials: { accessKeyId, secretAccessKey },
  });
  return client;
}

export const sesConfigured = (): boolean =>
  Boolean(process.env.SES_ACCESS_KEY_ID && process.env.SES_SECRET_ACCESS_KEY);

const headerSafe = (v: string) => v.replace(/[\r\n]+/g, " ");
const wrap76 = (b64: string) => b64.replace(/.{76}/g, "$&\r\n");
const b64 = (data: string | Uint8Array) =>
  wrap76(Buffer.from(typeof data === "string" ? Buffer.from(data, "utf-8") : data).toString("base64"));
/** RFC 2047 encoded-word, so names with accents or commas survive the header. */
const encodeWord = (v: string) => `=?UTF-8?B?${Buffer.from(headerSafe(v), "utf-8").toString("base64")}?=`;

/** multipart/mixed( multipart/alternative(text, html), attachments... ). */
function buildMime(email: OutgoingEmail, from: string, to: string[], replyTo: string): Uint8Array {
  const mixed = `mixed_${randomUUID()}`;
  const alt = `alt_${randomUUID()}`;
  const lines = [
    `From: ${from}`,
    `To: ${to.map(headerSafe).join(", ")}`,
    `Reply-To: ${headerSafe(replyTo)}`,
    `Subject: ${encodeWord(email.subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/mixed; boundary="${mixed}"`,
    "",
    `--${mixed}`,
    `Content-Type: multipart/alternative; boundary="${alt}"`,
    "",
    `--${alt}`,
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    b64(email.text),
    `--${alt}`,
    "Content-Type: text/html; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    b64(email.html ?? ""),
    `--${alt}--`,
  ];
  for (const a of email.attachments ?? []) {
    const name = headerSafe(a.filename).replace(/"/g, "");
    lines.push(
      `--${mixed}`,
      `Content-Type: ${a.contentType}; name="${name}"`,
      `Content-Disposition: attachment; filename="${name}"`,
      "Content-Transfer-Encoding: base64",
      "",
      b64(a.data),
    );
  }
  lines.push(`--${mixed}--`, "");
  return new Uint8Array(Buffer.from(lines.join("\r\n"), "utf-8"));
}

/** Sends one message. Returns the SES message id. Throws on any failure. */
export async function sendEmail(email: OutgoingEmail): Promise<string> {
  if (email.audience === "lead") assertDisclosed(email);

  const sender = process.env.SES_SENDER_EMAIL || "reports@stevenfrato.com";
  const to = Array.isArray(email.to) ? email.to : [email.to];
  const replyTo = email.replyTo ?? AGENT_EMAIL;
  const configurationSet = process.env.SES_CONFIGURATION_SET || "steven-frato-emails";

  if (email.attachments?.length) {
    const from = `${encodeWord(email.fromName ?? AGENT_NAME)} <${sender}>`;
    const result = await ses().send(
      new SendRawEmailCommand({
        RawMessage: { Data: buildMime(email, from, to, replyTo) },
        ConfigurationSetName: configurationSet,
      }),
    );
    if (!result.MessageId) throw new Error("SES returned no MessageId");
    return result.MessageId;
  }

  const result = await ses().send(
    new SendEmailCommand({
      Source: `${encodeWord(email.fromName ?? AGENT_NAME)} <${sender}>`,
      Destination: { ToAddresses: to },
      ReplyToAddresses: [replyTo],
      ConfigurationSetName: configurationSet,
      Message: {
        Subject: { Data: headerSafe(email.subject), Charset: "UTF-8" },
        Body: {
          ...(email.html ? { Html: { Data: email.html, Charset: "UTF-8" } } : {}),
          ...(email.text ? { Text: { Data: email.text, Charset: "UTF-8" } } : {}),
        },
      },
    }),
  );
  if (!result.MessageId) throw new Error("SES returned no MessageId");
  return result.MessageId;
}
