# CLAUDE.md - Project Context for AI Assistants

This file provides context for AI assistants (like Claude) working on this codebase.

## Project Overview

This is a real estate website for Steven Frato, a licensed real estate salesperson in New
Jersey (NJ License #2567370) **affiliated with Real Broker, LLC** since Aug 2026.

**Advertising compliance is load-bearing here.** N.J.A.C. 11:5-6.1 governs everything the
site and the drip emails publish:
- (b) every advertisement must carry Steven's licensed name AND the broker's registered
  business name — this explicitly covers "all electronic media including E-mail and the Internet"
- (b)1 the brokerage must appear **in larger print or more prominently** than the salesperson.
  `BrandLockup.astro` is the single component that enforces this; do not restyle it so that
  Steven's name becomes dominant
- (b)3 satisfied by the footer link to `BROKERAGE_URL`. **If that link is removed, the
  brokerage's main office telephone number becomes mandatory instead**
- (c) the brokerage name is followed by "Licensed Real Estate Broker" — "realty" and "real
  estate" alone are expressly prohibited
- (d) each phone number must be identified, hence `PHONE_LABEL` ("Cell")

Constants live in `src/data/contact.ts`, mirrored in `supabase/functions/_shared/contact.ts`
for the Deno runtime. No office address is published — the rule makes it optional ("may
display"), and Steven works as a service-area agent. The site focuses on seller-focused programmatic SEO with automated market data pages, lead capture, and email nurturing.

## Architecture

### Core Stack

- **Astro 7** - Static site generator with islands architecture (needs Node 22.23.4+).
  `compressHTML: true` is deliberate: the Astro 7 default can join words across inline elements.
  The compiler rejects unclosed tags.
- **Server secrets** are read with `getSecret` from `astro:env/server`. Never use
  `import.meta.env` for them: Astro copies those values into the built server code.
- **TypeScript** - Type safety throughout
- **React** - Used for email templates and interactive components
- **Netlify** - Hosting, functions, and form handling

### Key Directories

```
src/
├── components/     # Astro components (.astro files)
├── emails/         # React Email templates (.tsx files)
├── layouts/        # BaseLayout.astro (all pages use this)
├── pages/          # File-based routing
│   └── market/     # Programmatic SEO pages
├── styles/         # CSS variables and global styles
└── utils/          # SEO helpers and schema generators

data/
├── scripts/        # TypeScript data processing
│   ├── update-market-data.ts  # Streams Redfin files into processed JSON
│   └── generate-insights.ts   # Optional AI commentary (not run automatically)
└── processed/      # Output JSON files (counties.json, zipcodes.json)

netlify/functions/  # Serverless functions for form handling
```

### Data Flow

1. **Data update** (`data:update`): streams Redfin Data Center CSVs, keeps the three
   counties (monthly) and tracked ZIPs (rolling 3 months), and writes nothing unless
   its checks pass. If a download fails, check `redfin_data_center/index.json` for new paths.
2. **Page generation**: Astro reads the JSON at build time.
3. **Schedule**: `.github/workflows/update-market-data.yml` runs on the 8th and 18th.

**Market labels** come only from `src/utils/marketType.ts`: under 4 months of supply is a
seller's market, 4 to 6 balanced, over 6 buyer's. Fewer than 10 sales or no supply figure is
`unknown`: never fall back to "balanced". `market_type` is null in Supabase for these.
Percent changes arrive as percentages; day and month changes are days and months.

### Page Types

| Route Pattern | Template | Data Source |
|---------------|----------|-------------|
| `/market/` | `market/index.astro` | All counties |
| `/market/[county]/` | `market/[county].astro` | Single county + child zips |
| `/market/[zipcode]/` | `market/[zipcode].astro` | Single zip + nearby zips |

## Code Patterns

### Component Convention

- Astro components for static content
- React components only for interactive islands or email templates
- CSS scoped in `<style>` blocks, using CSS variables from `variables.css`

### Path Aliases

```typescript
import Component from '@components/Component.astro';
import { utility } from '@utils/seo';
import Layout from '@layouts/BaseLayout.astro';
import data from '@data/processed/counties.json';
```

### Schema.org Markup

All pages should include appropriate schema markup via the `schema` prop on `BaseLayout`:

```astro
<BaseLayout title="..." description="..." schema={schemaObject}>
```

Available schema generators in `src/utils/schema.ts`:
- `generateRealEstateAgentSchema()`
- `generateLocalBusinessSchema()`
- `generateMarketDataSchema()`
- `generateBreadcrumbSchema()`
- `generateListingSchema()`

### Market Data Types

```typescript
interface CountyData {
  region: string;
  slug: string;
  median_sale_price: number | null;
  median_sale_price_yoy: number | null;
  inventory: number | null;
  months_of_supply: number | null;
  median_dom: number | null;
  market_type: 'seller' | 'buyer' | 'balanced';
  ai_insight?: string;
}

interface ZipData {
  zipcode: string;
  city: string;
  county: string;
  nearby_zips: string[];
  // ... same metrics as CountyData
}
```

## Styling System

The site follows Steven's brand guide (Real Estate repo, `CLAUDE.md` and
`brand/tokens.json`). Tokens live in `src/styles/variables.css`.

```css
/* Surfaces */  --surface-page: #FFFFFF   --surface-sunken: #F4F6FA (Cloud)
                --surface-inverse: #0B1F3A (Frato Navy)
/* Text */      --text-primary: #0B1F3A   --text-secondary: #465063   --text-muted: #5B6676
/* Actions */   --accent: #1F5FD6 (Signal Blue)
/* Brand */     --brand-sky: #8FB8FF (on navy only)   --brand-violet: #6C4DF6 (thin rules only)
/* Type */      --font-heading: Montserrat   --font-ui / --font-body: Inter
```

- h1-h3 are all caps, set globally in `global.css`.
- Fonts are self-hosted through `src/styles/fonts.css`. Keep its weight ranges
  (Montserrat 600-900, Inter 400-700) or unweighted Montserrat headings turn thin.
- Overlays use the platform: the phone menu is a `popover`, the exit popup a modal
  `<dialog>`. `RegistrationGate` is deliberately not a native dialog, because
  Escape must collapse it without unlocking the listing.
- Square corners (buttons and inputs 4px). No shadows or gradients.
- The brokerage shows as Real's official outline logo (`public/images/brand/`, black on
  light, white on navy) **plus** "Real Broker, LLC" in text: Real says the logo alone is
  not compliant. Never trim the files (the outer edge is the logo's frame). Source: the Brand Elements portal linked from marketing.onereal.com.
  Use `BrandLockup`. Do not show market-type labels (seller's/balanced/buyer's) on the site;
  show the figures only.
- Anything on navy takes the `.on-navy` class, which re-points the text tokens.
  White panels inside it take `.on-light`. Page heroes and the footer use it,
  and its h1 gets the short violet bar automatically.
- Signal Blue fails contrast on navy and Sky fails on white; do not swap them.
- Headshots use `.brand-frame` (plain 4px black border, no offset or shadow).
- Page flow is a stack of full-width tiles: `.tile` (+ `.tile-cloud` or `.on-navy`),
  a centred `.tile-head`, `--tile-gap` between cards, and `.link-more` for the quiet
  second action. Inner-page navy openings and FAQ lists are styled once in `global.css`.
  The footer is light (Cloud).
- County photos live in `public/images/places/`. They are Creative Commons: any change
  to them must be reflected on `/photo-credits/`.
- Do not brighten or retouch the headshot. The home page shows the original in `.brand-frame`.
- Green and red are not market-direction colours. Red is for form errors.

### Component Styling Pattern

```astro
<style>
  .component {
    padding: var(--space-6);
    color: var(--text-primary);
    font-size: var(--text-base);
  }
</style>
```

## Email System

**Every lead-facing email is advertising under N.J.A.C. 11:5-6.1.** In Node, mail goes
out only through `sendEmail()` in `netlify/functions/_shared/email/send.ts`, which refuses
an `audience: "lead"` message unless both the HTML and text parts carry "Real Broker, LLC",
"Licensed Real Estate Broker" and Steven's name, and refuses any email whose `<h1>` is
Steven's name ((b)1). Do not call SES directly. The React Email `Header` (brokerage first and
larger) and `Footer` (the full disclosure) satisfy it; `npm run test:backend` checks all 25
drip templates through the gate.

### React Email Templates

Located in `src/emails/templates/`. Each template:
- Imports shared components (Header, Footer, Button)
- Accepts props for personalization (location, recipient name)
- Uses inline styles (email client compatibility)
- **Never invents a figure.** Market props are optional and the block that shows one is left
  out when it is missing. Sample values live in `Template.PreviewProps`, not in defaults.
- Phone numbers come from `src/data/contact.ts` with their label (`{PHONE_LABEL} {PHONE}`).

### Email Sequence

Drip steps live in `campaign_steps` (subject and `template_id` per step). `template_id` maps
to a React template in `netlify/functions/_shared/email/drip.ts`. Market figures come from
the bundled `data/processed/zipcodes.json`, so emails and pages always agree.

### Backend migration (in progress, Dec 2026)

Lead intake and email are moving from Supabase edge functions (Deno) into the Netlify
functions (Node). Supabase stays as the database, auth and storage. Switches, all off by
default, so a deploy changes nothing until one is set:

| Switch (Netlify env) | Effect |
|---|---|
| `INTAKE_IN_NODE=1` | The five forms (market report, contact/popup/quiz, checklists, town matcher, cash offer) run in Node instead of calling their edge function. Unset = rollback. |
| `DRIP_SHADOW=1` | `process-drip` (hourly) renders every due drip email with the React templates and runs the gate. Read-only; logs a summary. |
| `DRIP_NODE_TRACKS=seller,…` | `process-drip` sends those tracks. Set the **same value** in the Supabase function secrets so `send-scheduled-emails` skips them. |

The drip queue is claimed atomically by `claim_due_emails()` (migration 018); both senders use
it, so a row is sent by exactly one of them even if the switches disagree.

## Netlify Functions

### Form Handling

Each `/api/*` endpoint is a thin file in `netlify/functions/` over a module in
`netlify/functions/_shared/intake/` (shared validation, rate limiting and agent alerts live in
`intake/common.ts`):
- `handle-market-report.ts` validates and runs `intake/form-submission.ts` (ported verbatim from the `handle-form-submission` edge function; `tests/backend/parity.test.mjs` proves identical behaviour)
- `buyer-checklist-lead.ts` / `seller-checklist-lead.ts` → `intake/checklist.ts` (one pipeline, two configs; PDFs in the private `lead-magnets` bucket)
- `town-matcher-lead.ts` → `intake/town-matcher.ts`; `cash-offer-lead.ts` → `intake/cash-offer.ts` (emails Steven **before** saving: a failed send must suppress the Meta Lead event)
- `generate-pdf.tsx` renders the market report PDF on GET (the link in the welcome email)
- `process-drip.ts` hourly drip sender (see the switches above); `process-email-queue.ts` still triggers the Deno sender for the tracks Node does not own
- `unsubscribe.ts` proxies to the Supabase `unsubscribe` edge function. It exists because every email links to `/.netlify/functions/unsubscribe` and no such Netlify function existed — do not delete it or every unsubscribe link 404s again.
- `track-activity.ts` (`/api/track`) records per-lead page views; requires a valid signed visitor token.

**Repeat submissions update, they don't duplicate.** `handle-form-submission` branches on an existing lead: within 30 minutes with `qualify=1` it is popup step 2 completing the same signup (updates fields, re-campaigns if the intent changed, no second agent notification); otherwise it is a returning lead (updates fields, logs a `resubmit` activity row, **notifies Steven**). Unsubscribed/bounced leads are updated but never re-enrolled.

### Function Pattern

```typescript
import type { Handler } from "@netlify/functions";

const handler: Handler = async (event, context) => {
  // Parse request
  // Process data
  // Return response
  return {
    statusCode: 200,
    body: JSON.stringify({ success: true }),
  };
};

export { handler };
```

## Common Tasks

### Adding a New County

1. Add the county to `COUNTIES` in `data/scripts/update-market-data.ts`
2. Add its ZIP rows to `data/processed/zipcodes.json` (the tracked ZIP list)
3. Run `npm run data:update`
4. Pages auto-generate

### Modifying Market Card Display

Edit `src/components/MarketCard.astro`. The component accepts:
- `label`: Metric name
- `value`: Display value
- `change`: YoY change (triggers trend indicator)
- `icon`: 'price' | 'inventory' | 'time' | 'sale'

### Adding Email Template

1. Create new `.tsx` in `src/emails/templates/` using `Header` and `Footer`
2. Export the component with a props interface; figures optional, samples in `PreviewProps`
3. For a drip step: add a `campaign_steps` row and register the `template_id` in `netlify/functions/_shared/email/drip.ts`
4. Run `npm run test:backend`

## Testing

### Local Development

```bash
npm run dev      # Start dev server at localhost:4321
npm run build    # Full production build
npm run preview  # Preview production build
```

### Backend Tests

```bash
npm run test:backend   # intake, drip runner and Deno-vs-Node parity, against in-memory fakes
```

### Data Pipeline Testing

```bash
npm run data:update   # Download, check and write the latest figures (about 2 minutes)
```

## Environment Variables

Required for full functionality:

| Variable | Purpose | Required For |
|----------|---------|--------------|
| `ANTHROPIC_API_KEY` | AI insight generation | `data:insights` |
| `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` / `AWS_REGION` | SES credentials, **Supabase edge functions only** | Email sending (Deno) |
| `SES_ACCESS_KEY_ID` / `SES_SECRET_ACCESS_KEY` / `SES_REGION` | The same SES credentials for **Netlify**. Netlify reserves the `AWS_*` names (functions run on Lambda), and the SDK's default chain would pick up Netlify's own account, so they are named differently and passed explicitly | Email sending (Node) |
| `SES_SENDER_EMAIL` | Verified sender email (both runtimes) | Email sending |
| `AGENT_NOTIFY_EMAILS` / `AGENT_NOTIFY_EMAIL` | Who gets lead alerts (comma list); defaults to Steven | Lead alerts (both runtimes) |
| `DRIP_AUTO_ENROLL` | `true` to create drip rows for new leads (go-live gate, default off) | Drip (both runtimes) |
| `INTAKE_IN_NODE`, `DRIP_SHADOW`, `DRIP_NODE_TRACKS` | Migration switches, see "Backend migration" | Netlify |
| `NETLIFY_BUILD_HOOK` | Auto-rebuild trigger | GitHub Actions |
| `PUBLIC_GA4_ID` | GA4 Measurement ID (optional; injected only after cookie consent) | Analytics |
| `PUBLIC_ANALYTICS_DEBUG` | `true` to enable + log analytics in `npm run dev` | Analytics (local) |
| `SYNC_SECRET` | Auth token for `sync-zipcode-data` function | Email personalization |
| `SUPABASE_URL` | Supabase project URL | Lead pipeline |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service-role key | Lead pipeline |
| `LEAD_TOKEN_SECRET` | HMAC secret for unsubscribe + visitor tokens | Unsubscribe, behavior tracking |

**`LEAD_TOKEN_SECRET` must be identical** in the Netlify env and the Supabase edge-function env — tokens minted by one are verified by the other. Generate with `openssl rand -base64 48`.

**Note**: The `SES_SENDER_EMAIL` must be verified in Amazon SES console before sending emails.

**After each `npm run data:all`**, also sync the Supabase zipcode table so email personalization reflects fresh data:
```bash
curl -X POST https://stevenfrato.com/.netlify/functions/sync-zipcode-data \
  -H "X-Sync-Secret: $SYNC_SECRET"
```

## Consent, Lead Identity & Behavior Tracking

The funnel is: **accept cookies → submit email → lead in Supabase → on-site behavior recorded → behavior-triggered follow-up emails.**

### Consent (`src/utils/consent.ts` + `CookieConsent.astro`)

Opt-in gate, mounted once in `BaseLayout`:
- Matomo boots with `_paq.push(['requireCookieConsent'])` **before** the MTM container. It tracks *cookieless* (pageviews count, no visitor cookie) until accept, then `rememberCookieConsentGiven`. Deliberately **not** `requireConsent`, which would suppress tracking entirely.
- GA4 is **never** in the static head. `consent.ts` injects `gtag.js` on grant only.
- Decision stored in localStorage `sf_consent_v1` + mirrored to the `sf_consent` cookie. `/privacy/` has a "Change cookie preferences" button that calls `resetConsent()`.
- The exit popup will not fire while the banner is up (`getConsent() === null` guard in `showPopup()`).

### Signed lead tokens

One HMAC secret (`LEAD_TOKEN_SECRET`) backs two token purposes, implemented twice — keep these in sync:
- `supabase/functions/_shared/tokens.ts` (Deno, WebCrypto)
- `netlify/functions/_shared/tokens.ts` (Node, `node:crypto`)

Format `base64url(leadId).base64url(hmac("<purpose>:<payload>"))`. Purposes: `unsubscribe`, `visitor`. **The raw lead UUID never reaches the browser.** `verifyToken(..., allowLegacy=true)` still accepts the old unsigned `btoa(leadId:ts)` unsubscribe tokens so already-delivered emails keep working — drop that once the oldest campaign ages out.

### Lead identity (`src/utils/leadIdentity.ts`)

On a successful submit the server returns `lead_token`. Storage depends on consent: **granted** → `sf_lead` cookie (1 year, recognised across visits); **declined** → `sessionStorage` only. Also sets Matomo User ID to `SHA-256(lowercased email)`, consent-gated.

### Behavior tracking

`src/utils/leadActivity.ts` beacons page views to `/api/track` → `netlify/functions/track-activity.ts` → `lead_activity`. It **no-ops unless consent is granted AND a lead token exists** — anonymous visitors are never recorded. Geography comes from the `sf:town` / `sf:zip` / `sf:county` meta tags `BaseLayout` emits (so `zipcodes.json` never ships to the browser). Tool islands call `trackActivity('tool_use', { tool })` — tool identity only, never the figures entered.

`process-behavior-triggers` (daily 11am ET, an hour after the drip) → `send-behavior-triggers` edge function. Rules live in the `behavior_triggers` table: `town_repeat`, `tool_completed`, `high_intent_return` (agent alert only), `dormant_return`. Four suppression rules, all enforced before any send: lead must be `active`; max one behavior email per lead per 7 days; never on a day the drip has something queued/sent; per-trigger per-subject cooldown.

**Not buildable, don't try:** tracking what a lead searches on other websites. Third-party cookie restrictions ended cross-site individual tracking. The legitimate off-site option is ad-platform retargeting audiences (Meta/Google), where the network does the targeting and we never see individual browsing.

## Analytics

Matomo is loaded site-wide via the **Matomo Tag Manager** container snippet in `BaseLayout.astro` (container `YLdIYnl6` @ `analytics.gavinrozzi.com`, **idSite 27**), gated by the consent module above. Custom events are authored in code through the single helper `src/utils/analytics.ts`:

- `trackEvent(category, action, name?, value?)` — dual-dispatches to Matomo (`_paq`) and GA4 (`gtag`, only if `PUBLIC_GA4_ID` set). Categories: `Lead | Contact | Engagement | Navigation`. Tool interactions use `Engagement` for step/result events and `Lead` for CTA clicks.
- `trackSiteSearch(keyword, category?, count?)` — Matomo Site Search (used by the town/zip autocompletes).
- `initPageviewTracking()` — fires virtual pageviews on Astro `astro:after-swap` (view transitions don't auto-track). Called once in `BaseLayout`.
- `initLinkTracking()` — one delegated `document` listener that tracks ALL `tel:`/`mailto:` clicks site-wide, labeled by location (Header/Footer/Sticky CTA/Hero/Body). Called once in `BaseLayout`; do NOT add per-component phone/email handlers.

**Conventions**:
- Component `<script>` handlers bind on `astro:page-load` (NOT `DOMContentLoaded`, which doesn't re-fire under `<ClientRouter />`) and guard against double-binding with a `dataset.bound` flag.
- Tracking is production-only unless `PUBLIC_ANALYTICS_DEBUG=true`.
- **Goals** are matched on event Actions in the Matomo UI (idSite 27) — see the integration plan; they must be created manually (no goal-create API).

## Page Architecture (357 pages total)

| Route pattern | Count | Notes |
|---|---|---|
| `/market/[county]/` | 3 | County hubs — link to town grid, price ranges, comparisons |
| `/market/[zipcode]/` | 97 | ZIP pages — canonical → town page when 1:1 mapping |
| `/market/[county]/[townSlug]/` | ~130 | **Primary SEO targets** — town-name queries |
| `/market/[county]/price/[priceRange]/` | ~12 | Buyer-intent price-range pages |
| `/market/[county]/compare/[pair]/` | 14 | Decision-stage comparison pages |
| `/home-value/[townSlug]/` | ~130 | Seller-intent conversion pages (form above fold) |
| `/home-value/` | 1 | Hub page listing all towns |
| `/tools/` + 4 tool pages | 5 | Interactive tools (estimator, timing, proceeds, affordability) |
| `/moving-to/[townSlug]/` | 18 | Informational moving guides |
| `/moving-to/` | 1 | Moving guides hub |
| Static pages | ~8 | Home, about, contact, areas, market hub, listings, thank-you, privacy |

**Key data files:**
- `src/data/town-mappings.ts` — 130+ town→zip mappings; helpers: `getTownSlug()`, `getTownsByCountySlug()`, `getPrimaryZipForTown()`
- `src/data/comparisons.ts` — 14 hand-curated town comparison pairs
- `src/data/town-guides.ts` — content for 18 moving guide towns
- `src/utils/toolsCalc.ts` — pure calculation functions for all 4 tools

## Gotchas

1. **Static Generation**: Pages are built at build time. Data changes require rebuild + zipcode sync.
2. **Netlify Functions**: Use esbuild bundler (configured in `netlify.toml`). `process-email-queue.ts` is a Scheduled Function (v2 API).
3. **React Email**: Uses inline styles only - no external CSS
4. **Data Files**: Processed JSON is committed; source files are never saved
5. **Market Types**: See `src/utils/marketType.ts` (<4 = seller, >6 = buyer, thin data = unknown)
6. **No fake testimonials**: `TestimonialCard.astro` exists but only use with real client quotes Steven provides.
7. **Town page routing**: All town cards/links use `/market/[county-slug]/[town-slug]/` — NOT `/market/[zipcode]/`. `TownPreviewCard`, `TownSearchIsland`, and `Footer` are all updated to use this pattern.

## File Naming Conventions

- Components: PascalCase (`MarketCard.astro`)
- Pages: kebab-case or [param] (`[county].astro`)
- Utils: camelCase (`seo.ts`, `schema.ts`)
- Email templates: numbered prefix (`1-welcome-report.tsx`)
