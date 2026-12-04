/**
 * Shared shell for the weekly series (sellerweekly, buyerweekly) and the weekly
 * newsletter. Header/Footer carry the N.J.A.C. 11:5-6.1 disclosure; the close
 * block gives the labelled phone, email and Instagram, matching the checklists.
 *
 * Copy lives in the series files as plain data (title, paragraphs, bullets), so
 * editing an email never means touching layout code.
 */
import * as React from "react";
import { Body, Container, Head, Heading, Html, Img, Link, Preview, Section, Text } from "@react-email/components";
import { EMAIL, PHONE, PHONE_HREF, PHONE_LABEL } from "../../data/contact";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { Button } from "./Button";

export const INSTAGRAM = "steven_frato_realestate";
const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM}/`;
const REASON = "You're receiving this weekly email because you signed up at stevenfrato.com.";
const ICONS = "https://www.stevenfrato.com/images/email";

/**
 * Contact buttons, built for phones (most readers):
 *  - Call: tel: with the +1 number. iPhone asks "Call (609) 496-3330?" to
 *    confirm; Android opens the dialer with the number filled in.
 *  - Email: mailto: opens the reader's mail app. Read in the Gmail app, that
 *    is a Gmail compose window from the account they're signed in to. (A link
 *    cannot force Gmail when someone reads in Apple Mail or Outlook.)
 *  - Instagram: the https profile URL. iOS and Android hand it to the
 *    Instagram app when installed (app links), else the browser. An
 *    instagram:// link would fail outright for anyone without the app.
 * Icon-only square buttons (Steven's request): app-style Phone, Gmail and
 * Instagram icons, 64px shown from 192px PNGs (Gmail drops SVG; the rounded
 * corners are in the image because Outlook ignores border-radius). Alt text
 * names the action and the number/address, for screen readers and for mail
 * apps that block images. The labelled number ("Cell", N.J.A.C. 11:5-6.1(d))
 * and the email address are also written out in the Footer.
 */
const ICON_SIZE = 64;
const CONTACTS = [
  { href: PHONE_HREF, icon: "app-phone.png", alt: `Call Steven, ${PHONE_LABEL} ${PHONE}` },
  { href: `mailto:${EMAIL}?subject=${encodeURIComponent("Question for Steven")}`, icon: "app-gmail.png", alt: `Email Steven, ${EMAIL}` },
  { href: INSTAGRAM_URL, icon: "app-instagram.png", alt: `Message Steven on Instagram, @${INSTAGRAM}` },
];

/** A paragraph is a string, or a list of bullets. `**bold**` marks emphasis. */
export type Block = string | { list: string[] } | { callout: string };

export interface WeeklyContent {
  preview: string;
  title: string;
  blocks: Block[];
  cta?: { label: string; href: string };
  ps?: string;
}

export interface WeeklyProps {
  name?: string;
  unsubscribeUrl?: string;
}

/** "pat lee" -> "Pat". Falls back to "there". */
export const firstName = (name?: string): string => {
  const first = name?.trim().split(/\s+/)[0];
  return first ? first.charAt(0).toUpperCase() + first.slice(1) : "there";
};

/** Renders `**bold**` spans inside a sentence. */
const rich = (s: string): React.ReactNode[] =>
  s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i} style={strong}>{part.slice(2, -2)}</strong> : part,
  );

export const WeeklyLayout: React.FC<WeeklyProps & { content: WeeklyContent; children?: React.ReactNode }> = ({
  name,
  unsubscribeUrl,
  content,
  children,
}) => (
  <Html>
    <Head />
    <Preview>{content.preview}</Preview>
    <Body style={body}>
      <Container style={container}>
        <Header />
        <Section style={main}>
          <Heading as="h2" style={heading}>{content.title}</Heading>
          <Text style={paragraph}>Hi {firstName(name)},</Text>
          {content.blocks.map((b, i) =>
            typeof b === "string" ? (
              <Text key={i} style={paragraph}>{rich(b)}</Text>
            ) : "list" in b ? (
              <ul key={i} style={list}>
                {b.list.map((item, j) => (
                  <li key={j} style={listItem}>{rich(item)}</li>
                ))}
              </ul>
            ) : (
              <Section key={i} style={callout}>
                <Text style={calloutText}>{rich(b.callout)}</Text>
              </Section>
            ),
          )}
          {children}
          {content.cta && (
            <Section style={ctaRow}>
              <Button href={content.cta.href}>{content.cta.label}</Button>
            </Section>
          )}
          <Text style={paragraph}>Steven</Text>
          {content.ps && <Text style={ps}><strong>P.S.</strong> {rich(content.ps)}</Text>}

          <Section style={close}>
            <Text style={closeHead}>Questions? Tap to reach me</Text>
            <table role="presentation" align="center" cellPadding={0} cellSpacing={0} style={btnTable}>
              <tbody>
                <tr>
                  {CONTACTS.map((c) => (
                    <td key={c.icon} style={btnCell}>
                      <Link href={c.href} title={c.alt}>
                        <Img src={`${ICONS}/${c.icon}`} width={ICON_SIZE} height={ICON_SIZE} alt={c.alt} style={btnIcon} />
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </Section>
        </Section>
        <Footer unsubscribeUrl={unsubscribeUrl} reason={REASON} />
      </Container>
    </Body>
  </Html>
);

/** Turns a content record into a template component with PreviewProps. */
export function weeklyTemplate(content: WeeklyContent): React.FC<WeeklyProps> & { PreviewProps: WeeklyProps } {
  const T = ((props: WeeklyProps) => <WeeklyLayout {...props} content={content} />) as React.FC<WeeklyProps> & {
    PreviewProps: WeeklyProps;
  };
  T.PreviewProps = { name: "Pat Lee", unsubscribeUrl: "https://stevenfrato.com/.netlify/functions/unsubscribe?token=preview" };
  return T;
}

const NAVY = "#0B1F3A";
const BLUE = "#1F5FD6";

const body: React.CSSProperties = { backgroundColor: "#F4F6FA", fontFamily: 'Inter, -apple-system, "Segoe UI", Roboto, sans-serif' };
const container: React.CSSProperties = { maxWidth: "600px", margin: "0 auto", padding: "20px", backgroundColor: "#FFFFFF" };
const main: React.CSSProperties = { padding: "24px 4px" };
const heading: React.CSSProperties = {
  fontFamily: 'Montserrat, Inter, -apple-system, "Segoe UI", sans-serif',
  fontSize: "21px",
  fontWeight: 800,
  lineHeight: "1.3",
  textTransform: "uppercase",
  color: NAVY,
  margin: "0 0 20px",
  paddingBottom: "12px",
  borderBottom: "3px solid #6C4DF6",
};
const paragraph: React.CSSProperties = { fontSize: "16px", lineHeight: "1.6", color: "#1F2937", margin: "0 0 15px" };
const strong: React.CSSProperties = { color: NAVY };
const list: React.CSSProperties = { paddingLeft: "22px", margin: "0 0 15px" };
const listItem: React.CSSProperties = { fontSize: "16px", lineHeight: "1.6", color: "#1F2937", marginBottom: "8px" };
const callout: React.CSSProperties = { backgroundColor: "#F4F6FA", borderLeft: `4px solid ${BLUE}`, padding: "14px 18px", margin: "6px 0 18px" };
const calloutText: React.CSSProperties = { fontSize: "16px", lineHeight: "1.55", color: NAVY, margin: 0 };
const ctaRow: React.CSSProperties = { textAlign: "center", margin: "26px 0" };
const ps: React.CSSProperties = { fontSize: "15px", lineHeight: "1.6", color: "#465063", margin: "10px 0 0" };
const close: React.CSSProperties = { backgroundColor: NAVY, padding: "18px 20px", marginTop: "26px" };
const closeHead: React.CSSProperties = { fontSize: "14px", fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", color: "#FFFFFF", margin: "0 0 14px", textAlign: "center" };
const btnTable: React.CSSProperties = { borderCollapse: "collapse", margin: "0 auto" };
const btnCell: React.CSSProperties = { padding: "0 10px" };
const btnIcon: React.CSSProperties = { display: "block", border: 0 };
