import * as React from "react";
import { Section, Text, Hr, Link } from "@react-email/components";
import { AGENT_NAME, BROKERAGE_NAME, BROKERAGE_URL, LICENSE_TYPE } from "../../data/contact";

/**
 * N.J.A.C. 11:5-6.1(b)1: the brokerage must appear "in larger print or more
 * prominently" than the salesperson. It leads the header and is set larger and
 * heavier than Steven's name. The sizes are load-bearing: do not make the
 * salesperson line the bigger one. The Footer carries the rest of the disclosure.
 */
export const Header: React.FC = () => {
  return (
    <Section style={header}>
      <Text style={brokerage}>
        <Link href={BROKERAGE_URL} style={brokerageLink}>
          {BROKERAGE_NAME}
        </Link>
      </Text>
      <Text style={agent}>
        {AGENT_NAME}, Real Estate {LICENSE_TYPE}
      </Text>
      <Hr style={divider} />
    </Section>
  );
};

const header: React.CSSProperties = {
  textAlign: "center" as const,
  padding: "20px 0",
};

const brokerage: React.CSSProperties = {
  fontSize: "24px",
  fontWeight: 800,
  letterSpacing: "0.04em",
  textTransform: "uppercase" as const,
  color: "#0B1F3A",
  margin: "0",
};

const brokerageLink: React.CSSProperties = {
  color: "#0B1F3A",
  textDecoration: "none",
};

const agent: React.CSSProperties = {
  fontSize: "15px",
  fontWeight: 600,
  color: "#465063",
  margin: "6px 0 0",
};

const divider: React.CSSProperties = {
  borderTop: "2px solid #1F5FD6",
  margin: "20px 0 0",
};

export default Header;
