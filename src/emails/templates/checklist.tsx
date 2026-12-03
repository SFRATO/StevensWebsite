/**
 * The First-Time Home Buyer / Seller Checklist email (one template, two kinds).
 * Sent by netlify/functions/_shared/intake/checklist.ts with the PDF attached.
 * Replaces the two copies in supabase/functions/send-{buyer,seller}-checklist.
 *
 * COMPLIANCE (N.J.A.C. 11:5-6.1) - keep these if you restyle it:
 *   (b)1 the brokerage is MORE PROMINENT than Steven: the Real logo leads the
 *        email and is far larger than the 18px name below it. Its alt text is
 *        styled larger than the name too, so this still holds when a mail app
 *        blocks images. Do not enlarge the name past either.
 *   (b)3 the logo links to the broker's website.
 *   (c)  "Licensed Real Estate Broker" follows the brokerage name in the fine
 *        print. It was removed from under the logo on request, so keep that one.
 *   (d)  the phone number is labelled.
 *   (e)  "Salesperson", never "Agent".
 *
 * Look: Steven's brand guide (Real Estate repo, CLAUDE.md): Frato Navy, Signal
 * Blue, Sky Blue, violet only as a small accent, all-caps Montserrat headlines,
 * square corners, no shadows, framed headshot.
 */
import * as React from "react";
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
} from "@react-email/components";
import {
  AGENT_NAME,
  BROKERAGE_NAME,
  BROKERAGE_DESCRIPTOR,
  BROKERAGE_URL,
  LICENSE_TYPE,
  LICENSE_NUMBER,
  PHONE_LABEL,
  EMAIL,
  SERVICE_AREA,
  MAILING_ADDRESS,
} from "../../data/contact";

export type ChecklistKind = "buyer" | "seller";

const PHONE_HREF = "tel:+16094963330";
// Brand guide formats: dotted numbers, plus the brokerage's office line.
const PHONE = "609.496.3330";
const OFFICE_PHONE = "855.450.0422";
const INSTAGRAM = "steven_frato_realestate";

const REASON =
  "You received this because this address was used to request the checklist at stevenfrato.com.";
const OUTRO =
  "Have a question as you work through it? Just reply to this email, or call or text me. I'm happy to help.";

const COPY: Record<ChecklistKind, { title: string; preview: string; inside: [string, string][] }> = {
  buyer: {
    title: "First-Time Home Buyer Checklist",
    preview: "Your checklist is attached: from pre-approval to keys.",
    inside: [
      ["Before you tour", "Finances, pre-approval, and your real budget."],
      ["What to look for", "Structure, systems, water, and New Jersey specifics."],
      ["After your offer", "Attorney review through closing day."],
    ],
  },
  seller: {
    title: "First-Time Home Seller Checklist",
    preview: "Your checklist is attached: from getting ready to closing day.",
    inside: [
      ["Before you list", "Your numbers, your team, and getting the home ready."],
      ["On the market", "Pricing, showings, offers, and New Jersey specifics."],
      ["After you accept", "Attorney review through closing day."],
    ],
  },
};
const intro = (k: ChecklistKind) => `Here is your ${COPY[k].title}. It's attached to this email as a PDF.`;

// Brand guide colours.
const NAVY = "#0B1F3A";
const BLUE = "#1F5FD6";
const SKY = "#8FB8FF";
const VIOLET = "#6C4DF6";
const CLOUD = "#F4F6FA";
const INK = "#0A0A0A";
const SLATE = "#5B6676";
const RULE = "#DDE2EA";

// Mail apps that load web fonts get Montserrat and Inter; the rest get Arial.
const HEADLINE = "Montserrat,'Helvetica Neue',Arial,sans-serif";
const SANS = "Inter,Helvetica,Arial,sans-serif";
const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Montserrat:wght@700;800;900&display=swap";

function ChecklistEmail({ kind, fullName, siteUrl }: { kind: ChecklistKind; fullName: string; siteUrl: string }) {
  const assets = `${siteUrl}/images`;
  const copy = COPY[kind];
  return (
    <Html lang="en">
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link href={FONTS_URL} rel="stylesheet" />
      </Head>
      <Preview>{copy.preview}</Preview>
      <Body style={{ margin: 0, padding: "24px 12px", backgroundColor: "#E9EDF3", fontFamily: SANS }}>
        <Container style={card}>
          {/* Brokerage header */}
          <Section style={header}>
            <Link href={BROKERAGE_URL}>
              <Img
                src={`${assets}/email/real-logo-white-email.png`}
                width="182"
                height="84"
                alt={BROKERAGE_NAME}
                style={logo}
              />
            </Link>
            {/* Live text: the outline logo alone is not compliant, and this also
                survives blocked images. Larger than the 18px agent name. */}
            <Text style={brokerName}>{BROKERAGE_NAME}</Text>
          </Section>

          {/* Steven's name and headshot, below and smaller than the brokerage */}
          <Section style={agentBand}>
            <Row>
              <Column width="132" style={{ verticalAlign: "middle" }}>
                <Img
                  src={`${assets}/email/steven-frato-header-clean.png`}
                  width="113"
                  height="137"
                  alt=""
                  style={{ display: "block", border: "0" }}
                />
              </Column>
              <Column style={{ verticalAlign: "middle", paddingLeft: "6px" }}>
                <Text style={agentName}>{AGENT_NAME}</Text>
                <Text style={agentTitle}>Real Estate {LICENSE_TYPE}</Text>
                <Section style={violetBar}>&nbsp;</Section>
                <Text style={agentPhone}>
                  <Link href={PHONE_HREF} style={{ color: "#FFFFFF", textDecoration: "none" }}>
                    {PHONE} ({PHONE_LABEL})
                  </Link>
                </Text>
              </Column>
            </Row>
          </Section>

          {/* Message */}
          <Section style={{ padding: "32px 28px 8px" }}>
            <Text style={eyebrow}>Your free guide</Text>
            <Heading as="h1" style={title}>{copy.title}</Heading>
            <Text style={paragraph}>Hello {fullName},</Text>
            <Text style={paragraph}>{intro(kind)}</Text>
          </Section>

          {/* What's inside */}
          <Section style={{ padding: "0 28px" }}>
            <Section style={panel}>
              <Text style={panelTitle}>What&rsquo;s inside</Text>
              {copy.inside.map(([heading, detail], i) => (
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

          {/* Sign-off */}
          <Section style={signature}>
            <Text style={signName}>{AGENT_NAME}</Text>
            <Text style={role}>Real Estate {LICENSE_TYPE}, {BROKERAGE_NAME}</Text>
            <Text style={contact}>
              <Link href={`mailto:${EMAIL}`} style={link}>{EMAIL}</Link>
              {"  |  "}
              <Link href="https://stevenfrato.com" style={link}>stevenfrato.com</Link>
              <br />
              <Link href={`https://www.instagram.com/${INSTAGRAM}/`} style={link}>
                @{INSTAGRAM}
              </Link>
            </Text>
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
            {BROKERAGE_NAME}, {BROKERAGE_DESCRIPTOR}. Office: {OFFICE_PHONE}.
            <br />
            NJ Real Estate License #{LICENSE_NUMBER}.
            <br />
            Equal Housing Opportunity.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

function plainText(kind: ChecklistKind, fullName: string): string {
  return [
    `Hello ${fullName},`, "",
    intro(kind), "",
    "What's inside:",
    ...COPY[kind].inside.map(([heading, detail], i) => `${i + 1}. ${heading}: ${detail}`), "",
    OUTRO, "",
    BROKERAGE_NAME.toUpperCase(),
    BROKERAGE_DESCRIPTOR,
    `Office: ${OFFICE_PHONE}`,
    BROKERAGE_URL, "",
    `${AGENT_NAME}, Real Estate ${LICENSE_TYPE}`,
    `${PHONE} (${PHONE_LABEL})`,
    EMAIL,
    "https://stevenfrato.com", "",
    REASON,
    ...(MAILING_ADDRESS ? [MAILING_ADDRESS] : []),
    `NJ Real Estate License #${LICENSE_NUMBER}. Equal Housing Opportunity.`,
  ].join("\n");
}

export async function buildChecklistEmail(kind: ChecklistKind, fullName: string, siteUrl: string) {
  return {
    subject: `Your ${COPY[kind].title}`,
    html: await render(<ChecklistEmail kind={kind} fullName={fullName} siteUrl={siteUrl} />),
    text: plainText(kind, fullName),
  };
}

const card = { width: "100%", maxWidth: "600px", backgroundColor: "#FFFFFF" };
// Same navy as the agent band below, so the logo and background are one colour.
const header = { backgroundColor: NAVY, padding: "24px 20px 6px", textAlign: "center" as const };
const brokerName = {
  margin: "10px 0 0",
  fontFamily: HEADLINE,
  fontSize: "22px",
  lineHeight: "1.2",
  fontWeight: 900,
  letterSpacing: "1.6px",
  textTransform: "uppercase" as const,
  color: "#FFFFFF",
};
/* font* and color here style the alt text when images are blocked. */
const logo = {
  display: "block",
  margin: "0 auto",
  border: "0",
  color: "#FFFFFF",
  fontSize: "24px",
  fontWeight: 700,
};
const agentBand = { backgroundColor: NAVY, padding: "22px 28px 18px" };
const agentName = {
  margin: 0,
  fontFamily: HEADLINE,
  fontSize: "18px",
  lineHeight: "1.25",
  fontWeight: 900,
  letterSpacing: "1.4px",
  textTransform: "uppercase" as const,
  color: "#FFFFFF",
};
const agentTitle = {
  margin: "4px 0 0",
  fontSize: "11px",
  lineHeight: "1.5",
  letterSpacing: "1.4px",
  textTransform: "uppercase" as const,
  color: SKY,
};
const violetBar = {
  width: "40px",
  height: "4px",
  margin: "10px 0",
  backgroundColor: VIOLET,
  fontSize: "1px",
  lineHeight: "4px",
};
const agentPhone = { margin: 0, fontSize: "14px", fontWeight: 600, color: "#FFFFFF" };
const eyebrow = {
  display: "inline-block",
  margin: "0 0 12px",
  padding: "3px 8px",
  backgroundColor: BLUE,
  fontFamily: HEADLINE,
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "1.6px",
  textTransform: "uppercase" as const,
  color: "#FFFFFF",
};
const title = {
  margin: "0 0 22px",
  fontFamily: HEADLINE,
  fontSize: "26px",
  lineHeight: "1.2",
  fontWeight: 900,
  textTransform: "uppercase" as const,
  color: NAVY,
};
const paragraph = { margin: "0 0 16px", fontSize: "16px", lineHeight: "1.6", color: INK };
const panel = { backgroundColor: CLOUD, padding: "20px 20px 6px" };
const panelTitle = {
  margin: "0 0 14px",
  fontFamily: HEADLINE,
  fontSize: "13px",
  fontWeight: 800,
  letterSpacing: "1px",
  textTransform: "uppercase" as const,
  color: NAVY,
};
const number = {
  margin: 0,
  width: "28px",
  height: "28px",
  lineHeight: "28px",
  backgroundColor: NAVY,
  color: "#FFFFFF",
  fontFamily: HEADLINE,
  fontSize: "13px",
  fontWeight: 800,
  textAlign: "center" as const,
};
const itemTitle = { margin: 0, fontSize: "15px", lineHeight: "1.4", fontWeight: 700, color: NAVY };
const itemText = { margin: "2px 0 0", fontSize: "14px", lineHeight: "1.5", color: SLATE };
const button = {
  backgroundColor: BLUE,
  color: "#FFFFFF",
  borderRadius: "4px",
  padding: "14px 26px",
  fontFamily: HEADLINE,
  fontSize: "15px",
  fontWeight: 800,
  textDecoration: "none",
};
const signature = { borderTop: `1px solid ${RULE}`, padding: "20px 28px 24px" };
const signName = { margin: 0, fontSize: "15px", fontWeight: 700, color: NAVY };
const role = { margin: "2px 0 6px", fontSize: "13px", color: SLATE };
const contact = { margin: 0, fontSize: "13px", lineHeight: "1.8", color: SLATE };
const link = { color: BLUE, textDecoration: "none" };
const fine = {
  margin: "16px 0 0",
  padding: "0 12px",
  fontSize: "11px",
  lineHeight: "1.7",
  textAlign: "center" as const,
  color: SLATE,
};
