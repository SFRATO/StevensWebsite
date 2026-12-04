/**
 * Amazon SNS message signature verification (Node).
 *
 * The SES event endpoint cannot be authenticated any other way (SNS sends no
 * credentials), so this signature is the only thing stopping a forged "Bounce"
 * from marking a real lead bounced and cancelling their drip.
 *
 * SignatureVersion 1 (SHA1withRSA) and 2 (SHA256withRSA), per
 * https://docs.aws.amazon.com/sns/latest/dg/sns-verify-signature-of-message.html
 * Node port of supabase/functions/_shared/snsVerify.ts.
 */
import { X509Certificate, createVerify } from "node:crypto";

export interface SnsMessage {
  Type: string;
  MessageId: string;
  TopicArn: string;
  Message: string;
  Timestamp: string;
  Subject?: string;
  SubscribeURL?: string;
  Token?: string;
  Signature?: string;
  SignatureVersion?: string;
  SigningCertURL?: string;
}

/** Signed fields, in order, per message type. Subject only when present. */
const SIGNED_KEYS: Record<string, (keyof SnsMessage)[]> = {
  Notification: ["Message", "MessageId", "Subject", "Timestamp", "TopicArn", "Type"],
  SubscriptionConfirmation: ["Message", "MessageId", "SubscribeURL", "Timestamp", "Token", "TopicArn", "Type"],
  UnsubscribeConfirmation: ["Message", "MessageId", "SubscribeURL", "Timestamp", "Token", "TopicArn", "Type"],
};

/**
 * Only AWS hosts may supply a signing certificate or a SubscribeURL. Otherwise
 * a forged body could make us trust its own certificate, or fetch any URL.
 */
export function isAwsSnsUrl(raw: string | undefined): boolean {
  try {
    const url = new URL(raw ?? "");
    return url.protocol === "https:" && /^sns\.[a-z0-9-]+\.amazonaws\.com(\.cn)?$/.test(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function canonicalString(msg: SnsMessage): string {
  const keys = SIGNED_KEYS[msg.Type];
  if (!keys) throw new Error(`Unsignable SNS message type: ${msg.Type}`);
  return keys
    .filter((k) => msg[k] !== undefined && msg[k] !== null)
    .map((k) => `${k}\n${msg[k]}\n`)
    .join("");
}

// Certificates rotate rarely; keep them for the life of the instance.
const certs = new Map<string, X509Certificate>();

async function certificate(url: string): Promise<X509Certificate> {
  let cert = certs.get(url);
  if (!cert) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Signing certificate fetch failed: ${res.status}`);
    cert = new X509Certificate(await res.text());
    certs.set(url, cert);
  }
  return cert;
}

/** True only for a valid AWS signature. Never throws. */
export async function verifySnsMessage(msg: SnsMessage): Promise<boolean> {
  try {
    if (!isAwsSnsUrl(msg.SigningCertURL)) {
      console.error("SNS: refusing non-AWS SigningCertURL:", msg.SigningCertURL);
      return false;
    }
    if (!msg.Signature) return false;
    const cert = await certificate(msg.SigningCertURL!);
    const verifier = createVerify(msg.SignatureVersion === "2" ? "RSA-SHA256" : "RSA-SHA1");
    verifier.update(canonicalString(msg), "utf8");
    return verifier.verify(cert.publicKey, msg.Signature, "base64");
  } catch (err) {
    console.error("SNS signature verification error:", err);
    return false;
  }
}
