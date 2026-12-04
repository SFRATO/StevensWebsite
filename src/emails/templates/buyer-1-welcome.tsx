import * as React from "react";
import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Heading,
} from "@react-email/components";
import { PHONE, PHONE_LABEL } from "../../data/contact";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";

interface BuyerWelcomeEmailProps {
  name: string;
  town: string;
  zipcode?: string;
  county: string;
  medianPrice?: string;
  inventory?: number;
  marketType?: "seller" | "buyer" | "balanced";
  unsubscribeUrl?: string;
}

export const BuyerWelcomeEmail: React.FC<BuyerWelcomeEmailProps> & { PreviewProps?: BuyerWelcomeEmailProps } = ({
  name = "there",
  town = "your area",
  county = "your county",
  medianPrice,
  inventory,
  marketType,
  unsubscribeUrl,
}) => {
  const marketTypeLabel =
    marketType === "seller"
      ? "Seller's Market"
      : marketType === "buyer"
      ? "Buyer's Market"
      : marketType === "balanced"
      ? "Balanced Market"
      : undefined;

  const marketAdvice =
    marketType === "seller"
      ? "Homes are selling quickly, so being prepared to act fast is essential."
      : marketType === "buyer"
      ? "You have more options and negotiating power in the current market."
      : marketType === "balanced"
      ? "Supply and demand are balanced, giving you good options without excessive pressure."
      : undefined;

  const hasSnapshot = Boolean(medianPrice || inventory != null || marketTypeLabel);

  return (
    <Html>
      <Head />
      <Body style={body}>
        <Container style={container}>
          <Header />

          <Section style={content}>
            <Heading style={heading}>
              Your Guide to Buying in {town}
            </Heading>

            <Text style={paragraph}>Hi {name},</Text>

            <Text style={paragraph}>
              Thank you for your interest in finding a home in {town}, NJ. I'm
              excited to help you navigate this journey and find the perfect
              place to call home.
            </Text>

            {hasSnapshot && (
              <Section style={marketSnapshot}>
                <Text style={snapshotTitle}>Current Market Snapshot</Text>
                <table style={snapshotTable}>
                  <tbody>
                    {medianPrice && (
                      <tr>
                        <td style={snapshotLabel}>Median Price:</td>
                        <td style={snapshotValue}>{medianPrice}</td>
                      </tr>
                    )}
                    {inventory != null && (
                      <tr>
                        <td style={snapshotLabel}>Active Listings:</td>
                        <td style={snapshotValue}>{inventory} homes</td>
                      </tr>
                    )}
                    {marketTypeLabel && (
                      <tr>
                        <td style={snapshotLabel}>Market Conditions:</td>
                        <td style={snapshotValue}>{marketTypeLabel}</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </Section>
            )}

            {marketAdvice && (
              <>
                <Heading as="h3" style={subheading}>
                  What This Means for You
                </Heading>

                <Text style={paragraph}>
                  {marketAdvice}
                </Text>
              </>
            )}

            <Text style={paragraph}>
              Over the next two weeks, I'll send you valuable information about:
            </Text>

            <ul style={list}>
              <li style={listItem}>
                {town}'s best neighborhoods and what makes each unique
              </li>
              <li style={listItem}>
                Smart buying strategies for the current market
              </li>
              <li style={listItem}>
                How to maximize your buying power with today's financing options
              </li>
              <li style={listItem}>
                The home buying process from start to finish
              </li>
            </ul>

            <Section style={ctaSection}>
              <Button href="https://stevenfrato.com/contact/">
                Let's Start Your Home Search
              </Button>
            </Section>

            <Section style={consultationBox}>
              <Text style={consultationTitle}>
                Ready to start looking?
              </Text>
              <Text style={consultationText}>
                I'd love to learn about what you're looking for in your next home.
                Reply to this email or give me a call - I'm here to help, no pressure.
              </Text>
            </Section>

            <Text style={signature}>
              Looking forward to helping you find home,
              <br />
              <strong>Steven Frato</strong>
              <br />
              {PHONE_LABEL} {PHONE}
            </Text>
          </Section>

          <Footer unsubscribeUrl={unsubscribeUrl} />
        </Container>
      </Body>
    </Html>
  );
};

const body: React.CSSProperties = {
  backgroundColor: "#f6f6f6",
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

const container: React.CSSProperties = {
  maxWidth: "600px",
  margin: "0 auto",
  padding: "20px",
  backgroundColor: "#ffffff",
};

const content: React.CSSProperties = {
  padding: "30px 0",
};

const heading: React.CSSProperties = {
  fontSize: "24px",
  fontWeight: "bold",
  color: "#1a1a1a",
  margin: "0 0 20px",
};

const subheading: React.CSSProperties = {
  fontSize: "18px",
  fontWeight: "600",
  color: "#1a1a1a",
  margin: "25px 0 15px",
};

const paragraph: React.CSSProperties = {
  fontSize: "16px",
  lineHeight: "1.6",
  color: "#333",
  margin: "0 0 15px",
};

const marketSnapshot: React.CSSProperties = {
  backgroundColor: "#f9f9f9",
  padding: "20px",
  borderRadius: "8px",
  margin: "20px 0",
  border: "1px solid #e0e0e0",
};

const snapshotTitle: React.CSSProperties = {
  fontSize: "14px",
  fontWeight: "600",
  color: "#0B1F3A",
  textTransform: "uppercase" as const,
  letterSpacing: "0.5px",
  margin: "0 0 15px",
};

const snapshotTable: React.CSSProperties = {
  width: "100%",
  borderCollapse: "collapse" as const,
};

const snapshotLabel: React.CSSProperties = {
  fontSize: "14px",
  color: "#666",
  padding: "8px 0",
};

const snapshotValue: React.CSSProperties = {
  fontSize: "14px",
  fontWeight: "600",
  color: "#1a1a1a",
  textAlign: "right" as const,
  padding: "8px 0",
};

const list: React.CSSProperties = {
  paddingLeft: "20px",
  margin: "0 0 20px",
};

const listItem: React.CSSProperties = {
  fontSize: "16px",
  lineHeight: "1.8",
  color: "#333",
};

const ctaSection: React.CSSProperties = {
  textAlign: "center" as const,
  margin: "30px 0",
};

const consultationBox: React.CSSProperties = {
  backgroundColor: "#F4F6FA",
  padding: "20px",
  borderRadius: "0",
  margin: "25px 0",
};

const consultationTitle: React.CSSProperties = {
  fontSize: "16px",
  fontWeight: "600",
  color: "#1a1a1a",
  margin: "0 0 10px",
};

const consultationText: React.CSSProperties = {
  fontSize: "14px",
  color: "#666",
  margin: "0",
  lineHeight: "1.6",
};

const signature: React.CSSProperties = {
  fontSize: "16px",
  lineHeight: "1.6",
  color: "#333",
  margin: "30px 0 0",
};

BuyerWelcomeEmail.PreviewProps = {
  name: "Pat",
  town: "Cherry Hill",
  zipcode: "08002",
  county: "Camden County",
  medianPrice: "$512,000",
  inventory: 61,
  marketType: "seller",
  unsubscribeUrl: "https://stevenfrato.com/.netlify/functions/unsubscribe?token=preview",
} satisfies BuyerWelcomeEmailProps;

export default BuyerWelcomeEmail;
