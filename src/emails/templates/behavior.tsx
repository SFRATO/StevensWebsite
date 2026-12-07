/**
 * Behaviour follow-ups: emails sent because of what a lead did on the site
 * (netlify/functions/_shared/behavior.ts decides when). Same copy as the
 * hand-written versions in supabase/functions/send-behavior-triggers, on the
 * shared Header and Footer so they carry the N.J.A.C. 11:5-6.1 disclosure.
 *
 * Figures are optional. A missing figure leaves its line out; nothing is
 * invented.
 */
import * as React from "react";
import { Html, Head, Body, Container, Section, Text } from "@react-email/components";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";
import { PHONE, PHONE_LABEL } from "../../data/contact";

export interface MarketSnapshot {
  medianPrice?: string;
  priceChange?: string;
  daysOnMarket?: string;
  inventory?: number;
}

interface BaseProps {
  name: string;
  town?: string;
  market?: MarketSnapshot;
  unsubscribeUrl?: string;
}

const Layout: React.FC<{ unsubscribeUrl?: string; children: React.ReactNode }> = ({ unsubscribeUrl, children }) => (
  <Html>
    <Head />
    <Body style={body}>
      <Container style={container}>
        <Header />
        <Section style={content}>{children}</Section>
        <Footer unsubscribeUrl={unsubscribeUrl} />
      </Container>
    </Body>
  </Html>
);

const Snapshot: React.FC<{ market?: MarketSnapshot }> = ({ market }) => {
  if (!market) return null;
  const rows: [string, string][] = [];
  if (market.medianPrice) rows.push(["Median sale price", market.medianPrice]);
  if (market.priceChange) rows.push(["Year over year", market.priceChange]);
  if (market.daysOnMarket) rows.push(["Days on market", market.daysOnMarket]);
  if (market.inventory != null) rows.push(["Homes for sale", String(market.inventory)]);
  if (!rows.length) return null;
  return (
    <Section style={snapshot}>
      {rows.map(([label, value]) => (
        <Text key={label} style={snapshotRow}>
          <strong>{label}:</strong> {value}
        </Text>
      ))}
    </Section>
  );
};

export const TownRepeatEmail: React.FC<BaseProps & { ctaUrl: string }> & { PreviewProps?: BaseProps & { ctaUrl: string } } = ({
  name,
  town,
  market,
  ctaUrl,
  unsubscribeUrl,
}) => {
  const area = town ?? "your area";
  return (
    <Layout unsubscribeUrl={unsubscribeUrl}>
      <Text style={paragraph}>Hi {name},</Text>
      <Text style={paragraph}>I noticed {area} has been on your radar. Here's where that market stands right now:</Text>
      <Snapshot market={market} />
      <Text style={paragraph}>
        If you're weighing a move, the useful question usually isn't "what is my home worth" in the abstract. It's what
        it would realistically sell for in this specific market, this season.
      </Text>
      <Section style={buttonRow}>
        <Button href={ctaUrl}>Get a {area} home value estimate</Button>
      </Section>
      <Text style={paragraph}>
        Happy to talk it through with no pressure either way. Just reply to this email or call me ({PHONE_LABEL}{" "}
        {PHONE}).
      </Text>
      <Text style={paragraph}>Steven</Text>
    </Layout>
  );
};

export const ToolFollowupEmail: React.FC<BaseProps & { toolName: string; contactUrl: string }> & {
  PreviewProps?: BaseProps & { toolName: string; contactUrl: string };
} = ({ name, town, market, toolName, contactUrl, unsubscribeUrl }) => (
  <Layout unsubscribeUrl={unsubscribeUrl}>
    <Text style={paragraph}>Hi {name},</Text>
    <Text style={paragraph}>
      You ran the {toolName} on my site recently. Those tools give you a solid ballpark, but they can't see the things
      that actually move a number: condition, layout, what the three most comparable homes nearby just closed at.
    </Text>
    <Snapshot market={market} />
    <Text style={paragraph}>
      If it's useful, I'll put together the real version for {town ?? "your area"}: actual comparable sales, what I'd
      list at, and what you'd net. It takes me about twenty minutes and costs you nothing.
    </Text>
    <Section style={buttonRow}>
      <Button href={contactUrl}>Ask for the detailed numbers</Button>
    </Section>
    <Text style={paragraph}>Steven</Text>
  </Layout>
);

export const DormantReturnEmail: React.FC<BaseProps> & { PreviewProps?: BaseProps } = ({
  name,
  town,
  market,
  unsubscribeUrl,
}) => (
  <Layout unsubscribeUrl={unsubscribeUrl}>
    <Text style={paragraph}>Hi {name},</Text>
    <Text style={paragraph}>It's been a little while. Since you last looked, here's where {town ?? "your area"} stands:</Text>
    <Snapshot market={market} />
    <Text style={paragraph}>No agenda here. If you're still just watching, keep watching.</Text>
    <Text style={paragraph}>
      If your plans have firmed up, reply and tell me what you're thinking and I'll give you a straight read on timing.
    </Text>
    <Text style={paragraph}>Steven</Text>
  </Layout>
);

const sample: BaseProps = {
  name: "Pat",
  town: "Moorestown",
  market: { medianPrice: "$727,127", priceChange: "+3.1%", daysOnMarket: "21", inventory: 40 },
};
TownRepeatEmail.PreviewProps = { ...sample, ctaUrl: "https://stevenfrato.com/market/burlington-county/moorestown/" };
ToolFollowupEmail.PreviewProps = { ...sample, toolName: "net proceeds", contactUrl: "https://stevenfrato.com/contact/" };
DormantReturnEmail.PreviewProps = sample;

const body: React.CSSProperties = {
  backgroundColor: "#F4F6FA",
  fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
};
const container: React.CSSProperties = { margin: "0 auto", padding: "20px 0", maxWidth: "600px", backgroundColor: "#FFFFFF" };
const content: React.CSSProperties = { padding: "0 30px" };
const paragraph: React.CSSProperties = { fontSize: "16px", lineHeight: "1.6", color: "#0B1F3A", margin: "0 0 16px" };
const snapshot: React.CSSProperties = { backgroundColor: "#F4F6FA", padding: "16px 20px", margin: "8px 0 20px" };
const snapshotRow: React.CSSProperties = { fontSize: "15px", color: "#0B1F3A", margin: "0 0 6px" };
const buttonRow: React.CSSProperties = { margin: "8px 0 24px" };
