-- =============================================================================
-- 019: Weekly email campaign for every website lead
-- =============================================================================
--
-- Every form already stores the address in `leads`. This migration gives each
-- lead a 6-week weekly series and then an ongoing weekly newsletter.
--
--   1. Each existing campaign keeps step 1 (the immediate welcome its form
--      sends) and its steps 2..7 become one email a week for 6 weeks:
--        seller, both, general (consultation) -> sellerweekly-1..6
--        buyer, investor                      -> buyerweekly-1..6
--      Steps are UPSERTED in place on (campaign_id, step_number), never
--      deleted: deleting a step would cascade-delete its send history.
--      handle-form-submission already schedules every step of the lead's
--      campaign, so the market-report form picks this up with no code change.
--      The checklist, town-matcher and cash-offer intakes call enrollWeekly()
--      (netlify/functions/_shared/drip/enroll.ts), which schedules the steps
--      with delay_days > 0 only (their own email already went out).
--
--   2. A 'newsletter' campaign. Each issue is one campaign_steps row, sent ONCE
--      to the whole list by queue_newsletter_issue() (called each Tuesday by
--      netlify/functions/schedule-newsletter.ts). broadcast_at records when.
--      interest_types is empty, so assign_campaign_to_lead() never picks it.
--
--   3. mailing_list: one row per address, for the Supabase table editor.
--
-- Sending: process-drip (Node) must own the new tracks. Set
-- DRIP_NODE_TRACKS to include sellerweekly,buyerweekly,newsletter in BOTH
-- Netlify and the Supabase function secrets. The Deno sender has no templates
-- for them and would fail those rows.
--
-- NOTE: pending rows that already point at a rewritten step (from a manual
-- CRM enrollment) will send the new weekly email at their old time.
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. Weekly series steps
-- -----------------------------------------------------------------------------
WITH series(family, step_number, template_id, subject_template, delay_days, description) AS (
  VALUES
    ('seller', 2, 'sellerweekly-1-worth',    'What your home is worth vs. what it sells for', 7,  'Week 1: value vs. sale price'),
    ('seller', 3, 'sellerweekly-2-prep',     'Prep that pays (and prep that doesn''t)',       14, 'Week 2: prep worth doing'),
    ('seller', 4, 'sellerweekly-3-timeline', 'The NJ selling timeline, step by step',         21, 'Week 3: NJ selling timeline'),
    ('seller', 5, 'sellerweekly-4-net',      'What you''ll actually walk away with',          28, 'Week 4: net proceeds'),
    ('seller', 6, 'sellerweekly-5-agent',    'How to pick the right listing agent',           35, 'Week 5: choosing an agent'),
    ('seller', 7, 'sellerweekly-6-call',     'Want a plan for your home?',                    42, 'Week 6: 15-minute call'),
    ('buyer',  2, 'buyerweekly-1-budget',      'Your real budget is more than the mortgage',  7,  'Week 1: full monthly cost'),
    ('buyer',  3, 'buyerweekly-2-preapproval', 'Get pre-approved before you shop',            14, 'Week 2: pre-approval'),
    ('buyer',  4, 'buyerweekly-3-timeline',    'The NJ buying timeline, step by step',        21, 'Week 3: NJ buying timeline'),
    ('buyer',  5, 'buyerweekly-4-offers',      'How to write an offer that wins',             28, 'Week 4: winning offers'),
    ('buyer',  6, 'buyerweekly-5-programs',    'First-time buyer help you might qualify for', 35, 'Week 5: first-time buyer help'),
    ('buyer',  7, 'buyerweekly-6-call',        'Ready to make a plan?',                       42, 'Week 6: 15-minute call')
),
targets(slug, family) AS (
  VALUES ('seller', 'seller'), ('both', 'seller'), ('general', 'seller'),
         ('buyer', 'buyer'), ('investor', 'buyer')
)
INSERT INTO public.campaign_steps (campaign_id, step_number, template_id, subject_template, delay_days, send_hour, description)
SELECT c.id, s.step_number, s.template_id, s.subject_template, s.delay_days, 10, s.description
  FROM targets t
  JOIN public.campaigns c ON c.slug = t.slug
  JOIN series s ON s.family = t.family
ON CONFLICT (campaign_id, step_number) DO UPDATE
   SET template_id      = EXCLUDED.template_id,
       subject_template = EXCLUDED.subject_template,
       delay_days       = EXCLUDED.delay_days,
       send_hour        = EXCLUDED.send_hour,
       description      = EXCLUDED.description;

-- Consultation leads previously got a 4-step track; it is now the seller series.
UPDATE public.campaigns SET description = 'Welcome email, then the 6-week weekly series (seller or buyer content)'
 WHERE slug IN ('seller', 'buyer', 'both', 'investor', 'general');

-- -----------------------------------------------------------------------------
-- 2. Newsletter
-- -----------------------------------------------------------------------------
ALTER TABLE public.campaign_steps ADD COLUMN IF NOT EXISTS broadcast_at TIMESTAMPTZ;
COMMENT ON COLUMN public.campaign_steps.broadcast_at IS
  'Newsletter issues only: when queue_newsletter_issue() sent this issue to the list. NULL = not sent yet.';

INSERT INTO public.campaigns (name, slug, description, interest_types)
VALUES ('Weekly Newsletter', 'newsletter',
        'One issue every Tuesday to every active lead who has finished the weekly series',
        ARRAY[]::public.interest_type[])
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.campaign_steps (campaign_id, step_number, template_id, subject_template, delay_days, send_hour, description)
SELECT c.id, v.n, v.template_id, v.subject, 0, 10, v.description
  FROM public.campaigns c,
       (VALUES
         (1, 'newsletter-1-snapshot',   'Your NJ market check-in',                                   'Market snapshot'),
         (2, 'newsletter-2-renovate',   'Renovate before selling, or sell as-is?',                   'Tip: renovate or as-is'),
         (3, 'newsletter-3-snapshot',   'Market numbers, and how to read them',                      'Market snapshot'),
         (4, 'newsletter-4-taxes',      'Think your property taxes are too high?',                   'Tip: tax appeals'),
         (5, 'newsletter-5-snapshot',   'This month''s numbers in Burlington, Mercer and Middlesex', 'Market snapshot'),
         (6, 'newsletter-6-rent-vs-buy','Rent vs. buy: the honest math',                             'Tip: rent vs. buy'),
         (7, 'newsletter-7-snapshot',   'Where the market is now',                                   'Market snapshot'),
         (8, 'newsletter-8-next-year',  'Moving in the next year? Start now',                        'Tip: plan a move')
       ) AS v(n, template_id, subject, description)
 WHERE c.slug = 'newsletter'
ON CONFLICT (campaign_id, step_number) DO NOTHING;

-- Queue one issue for everyone eligible, exactly once. Returns rows queued
-- (0 if the issue was already broadcast). process-drip sends them hourly.
--
-- Eligible: status 'active', signed up at least 6 days ago, and nothing still
-- pending or in flight for them (so nobody in the weekly series gets two
-- marketing emails in one week).
CREATE OR REPLACE FUNCTION public.queue_newsletter_issue(p_step_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  queued INTEGER;
BEGIN
  PERFORM 1
     FROM public.campaign_steps cs
     JOIN public.campaigns c ON c.id = cs.campaign_id
    WHERE cs.id = p_step_id AND c.slug = 'newsletter' AND cs.broadcast_at IS NULL
      FOR UPDATE OF cs;
  IF NOT FOUND THEN
    RETURN 0;
  END IF;

  INSERT INTO public.scheduled_emails (lead_id, campaign_step_id, scheduled_for, status)
  SELECT l.id, p_step_id, now(), 'pending'
    FROM public.leads l
   WHERE l.status = 'active'
     AND l.created_at < now() - interval '6 days'
     AND NOT EXISTS (
           SELECT 1 FROM public.scheduled_emails q
            WHERE q.lead_id = l.id AND q.status IN ('pending', 'sending'))
  ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS queued = ROW_COUNT;

  UPDATE public.campaign_steps SET broadcast_at = now() WHERE id = p_step_id;
  RETURN queued;
END;
$$;

REVOKE ALL ON FUNCTION public.queue_newsletter_issue(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.queue_newsletter_issue(UUID) TO service_role;

-- -----------------------------------------------------------------------------
-- 3. mailing_list view
-- security_invoker = on: evaluated with the caller's rights, so leads' RLS
-- applies (see 006 for why a plain view here would leak every address).
-- -----------------------------------------------------------------------------
DROP VIEW IF EXISTS public.mailing_list;
CREATE VIEW public.mailing_list
WITH (security_invoker = on) AS
SELECT l.email,
       l.name,
       COALESCE(l.submission_type, 'market-report') AS signup_form,
       l.interest_type,
       l.status,
       l.created_at                                 AS signed_up,
       c.slug                                       AS campaign,
       COALESCE(e.sent, 0)                          AS emails_sent,
       COALESCE(e.queued, 0)                        AS emails_queued,
       e.last_sent_at,
       l.next_email_at,
       l.utm_source,
       l.utm_campaign,
       l.id                                         AS lead_id
  FROM public.leads l
  LEFT JOIN public.campaigns c ON c.id = l.campaign_id
  LEFT JOIN (
        SELECT lead_id,
               COUNT(*) FILTER (WHERE sent_at IS NOT NULL) AS sent,
               COUNT(*) FILTER (WHERE status = 'pending')  AS queued,
               MAX(sent_at)                                AS last_sent_at
          FROM public.scheduled_emails
         GROUP BY lead_id
       ) e ON e.lead_id = l.id;

REVOKE ALL ON public.mailing_list FROM anon;

COMMIT;

-- -----------------------------------------------------------------------------
-- OPTIONAL one-off backfill (not run by this migration).
-- By default, leads that existed before go-live are NOT put through the series;
-- they simply start receiving the newsletter. To put existing active leads with
-- no email history through the 6-week series instead (week 1 next Tuesday-ish),
-- run this once by hand AFTER go-live:
--
-- INSERT INTO public.scheduled_emails (lead_id, campaign_step_id, scheduled_for, status)
-- SELECT l.id, cs.id,
--        date_trunc('day', now()) + (cs.delay_days - 7 + 1) * interval '1 day' + interval '15 hours',
--        'pending'
--   FROM public.leads l
--   JOIN public.campaign_steps cs ON cs.campaign_id = l.campaign_id AND cs.delay_days > 0
--  WHERE l.status = 'active'
--    AND NOT EXISTS (SELECT 1 FROM public.scheduled_emails q WHERE q.lead_id = l.id)
-- ON CONFLICT DO NOTHING;
-- -----------------------------------------------------------------------------
