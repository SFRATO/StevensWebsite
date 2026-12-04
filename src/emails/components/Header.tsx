import * as React from "react";
import { Section, Img, Link } from "@react-email/components";
import { AGENT_NAME, BROKERAGE_NAME, BROKERAGE_URL, LICENSE_TYPE } from "../../data/contact";

/**
 * Email version of the website header (src/components/Header.astro +
 * BrandLockup size "sm"): Real's black outline logo, then the brokerage name,
 * Steven's name and "LICENSED SALESPERSON", on white with a 1px hairline.
 *
 * N.J.A.C. 11:5-6.1(b)1: the brokerage must appear "in larger print or more
 * prominently" than the salesperson. The logo plus the 18px/800 brokerage name
 * lead, Steven's name is 13px. The sizes are load-bearing: do not make the
 * salesperson line the bigger one. Real says the logo alone is not compliant,
 * so the registered name is always set in text beside it. (b)3: the brokerage
 * links to Real's site. The Footer carries the rest of the disclosure.
 *
 * Laid out with a table, not flexbox: Outlook and Gmail ignore flex.
 */
const LOGO_URL = "https://www.stevenfrato.com/images/brand/real-logo-black.png"; // 600x276, never trimmed
const LOGO_H = 52;
const LOGO_W = Math.round((600 / 276) * LOGO_H);

export const Header: React.FC = () => {
  return (
    <Section style={header}>
      <table role="presentation" cellPadding={0} cellSpacing={0} style={{ borderCollapse: "collapse" }}>
        <tbody>
          <tr>
            <td style={{ verticalAlign: "middle", paddingRight: "14px" }}>
              <Link href={BROKERAGE_URL}>
                <Img src={LOGO_URL} width={LOGO_W} height={LOGO_H} alt="Real" style={logo} />
              </Link>
            </td>
            <td style={{ verticalAlign: "middle" }}>
              <Link href={BROKERAGE_URL} style={brokerage}>
                {BROKERAGE_NAME}
              </Link>
              <div style={agent}>{AGENT_NAME}</div>
              <div style={license}>Licensed {LICENSE_TYPE}</div>
            </td>
          </tr>
        </tbody>
      </table>
    </Section>
  );
};

const NAVY = "#0B1F3A";

const header: React.CSSProperties = {
  backgroundColor: "#FFFFFF",
  padding: "14px 4px 16px",
  borderBottom: "1px solid #DDE2EA",
};

const logo: React.CSSProperties = { display: "block", border: 0 };

const brokerage: React.CSSProperties = {
  display: "block",
  fontFamily: 'Montserrat, "Helvetica Neue", Arial, sans-serif',
  fontSize: "18px",
  fontWeight: 800,
  lineHeight: "1.15",
  letterSpacing: "-0.01em",
  textTransform: "uppercase",
  whiteSpace: "nowrap",
  color: NAVY,
  textDecoration: "none",
};

const agent: React.CSSProperties = {
  fontFamily: 'Inter, -apple-system, "Segoe UI", Roboto, Arial, sans-serif',
  fontSize: "13px",
  fontWeight: 500,
  lineHeight: "1.3",
  color: "#465063",
  marginTop: "3px",
};

const license: React.CSSProperties = {
  fontFamily: 'Inter, -apple-system, "Segoe UI", Roboto, Arial, sans-serif',
  fontSize: "11px",
  lineHeight: "1.3",
  letterSpacing: "0.18em",
  textTransform: "uppercase",
  color: "#5B6676",
};

export default Header;
