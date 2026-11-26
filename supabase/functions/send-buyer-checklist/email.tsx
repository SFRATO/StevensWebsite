/** @jsxRuntime classic */
/** @jsx React.createElement */
/** @jsxFrag React.Fragment */
/**
 * The First-Time Home Buyer Checklist email, built with React Email.
 *
 * It lives beside the function rather than in src/emails/templates because the
 * function runs on Deno and is deployed on its own.
 *
 * COMPLIANCE (N.J.A.C. 11:5-6.1) - keep these if you restyle it:
 *   (b)1 the brokerage is MORE PROMINENT than Steven: the Real logo leads the
 *        email and is far larger than the 16px name. Its alt text is styled
 *        large too, so this still holds when a mail app blocks images.
 *   (b)3 the logo links to the broker's website.
 *   (c)  "Licensed Real Estate Broker" appears under the logo.
 *   (d)  the phone number is labelled.
 *   (e)  "Salesperson", never "Agent".
 */
import React from "npm:react@19.2.3";
// Not used directly. React Email renders with react-dom, which must match React
// exactly; without this pin Deno picks a newer react-dom and rendering throws.
import "npm:react-dom@19.2.3";
import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  render,
  Row,
  Section,
  Text,
} from "npm:@react-email/components@0.0.34";
import {
  AGENT_NAME,
  BROKERAGE_NAME,
  BROKERAGE_DESCRIPTOR,
  BROKERAGE_URL,
  LICENSE_TYPE,
  LICENSE_NUMBER,
  PHONE,
  PHONE_LABEL,
  EMAIL,
  SERVICE_AREA,
  MAILING_ADDRESS,
} from "../_shared/contact.ts";

const SUBJECT = "Your First-Time Home Buyer Checklist";
const PHONE_HREF = "tel:+16094963330";
const INSTAGRAM = "steven_frato_realestate";

const REASON =
  "You received this because this address was used to request the checklist at stevenfrato.com.";
const INTRO = "Here is your First-Time Home Buyer Checklist. It's attached to this email as a PDF.";
const OUTRO =
  "Have a question as you work through it? Just reply to this email, or call or text me. I'm happy to help.";

const INSIDE = [
  ["Before you tour", "Finances, pre-approval, and your real budget."],
  ["What to look for", "Structure, systems, water, and New Jersey specifics."],
  ["After your offer", "Attorney review through closing day."],
];

// Colours from the brand kit. DARK must match the logo file's own background.
const DARK = "#161618";
const CYAN = "#1FB1F2";
const INK = "#17202A";
const SOFT = "#44536A";
const MUTED = "#5D6B80";
const PAGE = "#EEF1F5";
const TINT = "#F4F7FB";
const RULE = "#DDE3EC";

// Web fonts are unreliable in mail apps, so these fall back to system faces.
const SANS = "Ubuntu,-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif";

function ChecklistEmail({ fullName, siteUrl }: { fullName: string; siteUrl: string }) {
  const assets = `${siteUrl}/images`;
  return (
    <Html lang="en">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <Preview>Your checklist is attached: from pre-approval to keys.</Preview>
      <Body style={{ margin: 0, padding: "24px 12px", backgroundColor: PAGE, fontFamily: SANS }}>
        <Container style={card}>
          {/* Brokerage header */}
          <Section style={header}>
            <Link href={BROKERAGE_URL}>
              <Img
                src={`${assets}/email/real-broker-logo.png`}
                width="182"
                height="104"
                alt={BROKERAGE_NAME}
                style={logo}
              />
            </Link>
            <Text style={descriptor}>{BROKERAGE_DESCRIPTOR}</Text>
          </Section>
          <Section style={accent}>&nbsp;</Section>

          {/* Message */}
          <Section style={{ padding: "32px 28px 8px" }}>
            <Text style={eyebrow}>Your free guide</Text>
            <Heading as="h1" style={title}>First-Time Home Buyer Checklist</Heading>
            <Text style={paragraph}>Hello {fullName},</Text>
            <Text style={paragraph}>{INTRO}</Text>
          </Section>

          {/* What's inside */}
          <Section style={{ padding: "0 28px" }}>
            <Section style={panel}>
              <Text style={panelTitle}>What&rsquo;s inside</Text>
              {INSIDE.map(([heading, detail], i) => (
                <Row key={heading}>
                  <Column width="44" style={{ verticalAlign: "top", paddingBottom: "14px" }}>
                    <Text style={number}>{i + 1}</Text>
                  </Column>
                  <Column style={{ verticalAlign: "top", paddingBottom: "14px" }}>
                    <Text style={itemTitle}>{heading}</Text>
                    <Text style={itemText}>{detail}</Text>
                  </Column>
                </Row>
              ))}
            </Section>
          </Section>

          {/* Call to action */}
          <Section style={{ padding: "22px 28px 30px", textAlign: "center" }}>
            <Text style={{ ...paragraph, textAlign: "left" }}>{OUTRO}</Text>
            <Button href={PHONE_HREF} style={button}>
              Call or text {PHONE} ({PHONE_LABEL})
            </Button>
          </Section>

          {/* Signature */}
          <Section style={signature}>
            <Row>
              <Column width="88" style={{ verticalAlign: "middle" }}>
                <Img
                  src={`${assets}/headshot-2026-square.jpg`}
                  width="72"
                  height="72"
                  alt=""
                  style={headshot}
                />
              </Column>
              <Column style={{ verticalAlign: "middle" }}>
                <Text style={name}>{AGENT_NAME}</Text>
                <Text style={role}>{LICENSE_TYPE}, {BROKERAGE_NAME}</Text>
                <Text style={contact}>
                  <Link href={`mailto:${EMAIL}`} style={link}>{EMAIL}</Link>
                  <br />
                  <Link href="https://stevenfrato.com" style={link}>stevenfrato.com</Link>
                  <br />
                  <Link href={`https://www.instagram.com/${INSTAGRAM}/`} style={link}>
                    @{INSTAGRAM}
                  </Link>
                </Text>
              </Column>
            </Row>
          </Section>
        </Container>

        {/* Live text, so it survives blocked images. */}
        <Container style={{ maxWidth: "600px" }}>
          <Text style={fine}>
            {REASON}
            <br />
            Serving {SERVICE_AREA}.
            <br />
            {MAILING_ADDRESS ? <>{MAILING_ADDRESS}<br /></> : null}
            {BROKERAGE_NAME}, {BROKERAGE_DESCRIPTOR}. NJ Real Estate License #{LICENSE_NUMBER}.
            <br />
            Equal Housing Opportunity.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

function plainText(fullName: string): string {
  return [
    `Hello ${fullName},`, "",
    INTRO, "",
    "What's inside:",
    ...INSIDE.map(([heading, detail], i) => `${i + 1}. ${heading}: ${detail}`), "",
    OUTRO, "",
    BROKERAGE_NAME.toUpperCase(),
    BROKERAGE_DESCRIPTOR,
    BROKERAGE_URL, "",
    `${AGENT_NAME}, ${LICENSE_TYPE}`,
    `${PHONE} (${PHONE_LABEL})`,
    EMAIL,
    "https://stevenfrato.com", "",
    REASON,
    ...(MAILING_ADDRESS ? [MAILING_ADDRESS] : []),
    `NJ Real Estate License #${LICENSE_NUMBER}. Equal Housing Opportunity.`,
  ].join("\n");
}

export async function buildChecklistEmail(fullName: string, siteUrl: string) {
  return {
    subject: SUBJECT,
    html: await render(<ChecklistEmail fullName={fullName} siteUrl={siteUrl} />),
    text: plainText(fullName),
  };
}

const card = {
  width: "100%",
  maxWidth: "600px",
  backgroundColor: "#FFFFFF",
  borderRadius: "12px",
  overflow: "hidden",
};
const header = { backgroundColor: DARK, padding: "28px 20px 20px", textAlign: "center" as const };
/* font* and color here style the alt text when images are blocked. */
const logo = {
  display: "block",
  margin: "0 auto",
  border: "0",
  color: CYAN,
  fontSize: "24px",
  fontWeight: 700,
};
const descriptor = {
  margin: "10px 0 0",
  fontSize: "11px",
  letterSpacing: "2px",
  textTransform: "uppercase" as const,
  color: "#A7B0BC",
};
const accent = { backgroundColor: CYAN, height: "4px", fontSize: "1px", lineHeight: "4px" };
const eyebrow = {
  margin: "0 0 8px",
  fontSize: "11px",
  fontWeight: 700,
  letterSpacing: "2px",
  textTransform: "uppercase" as const,
  color: "#1E4A73",
};
const title = { margin: "0 0 22px", fontSize: "26px", lineHeight: "1.25", color: INK };
const paragraph = { margin: "0 0 16px", fontSize: "16px", lineHeight: "1.6", color: INK };
const panel = { backgroundColor: TINT, borderRadius: "10px", padding: "20px 20px 6px" };
const panelTitle = { margin: "0 0 14px", fontSize: "14px", fontWeight: 700, color: INK };
const number = {
  margin: 0,
  width: "28px",
  height: "28px",
  lineHeight: "28px",
  borderRadius: "14px",
  backgroundColor: DARK,
  color: CYAN,
  fontSize: "13px",
  fontWeight: 700,
  textAlign: "center" as const,
};
const itemTitle = { margin: 0, fontSize: "15px", lineHeight: "1.4", fontWeight: 700, color: INK };
const itemText = { margin: "2px 0 0", fontSize: "14px", lineHeight: "1.5", color: SOFT };
const button = {
  backgroundColor: CYAN,
  color: "#05090D",
  borderRadius: "999px",
  padding: "14px 26px",
  fontSize: "16px",
  fontWeight: 700,
  textDecoration: "none",
};
const signature = { borderTop: `1px solid ${RULE}`, padding: "22px 28px" };
const headshot = { display: "block", borderRadius: "36px", border: `2px solid ${CYAN}` };
const name = { margin: 0, fontSize: "16px", fontWeight: 700, color: INK };
const role = { margin: "2px 0 6px", fontSize: "13px", color: MUTED };
const contact = { margin: 0, fontSize: "13px", lineHeight: "1.7", color: SOFT };
const link = { color: "#1E4A73", textDecoration: "none" };
const fine = {
  margin: "16px 0 0",
  padding: "0 12px",
  fontSize: "11px",
  lineHeight: "1.7",
  textAlign: "center" as const,
  color: MUTED,
};
