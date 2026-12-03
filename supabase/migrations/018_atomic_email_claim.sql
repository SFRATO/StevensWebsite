-- =============================================================================
-- 018: atomic claim for the drip queue
-- =============================================================================
--
-- send-scheduled-emails used to SELECT pending rows and then mark each one
-- 'sending' in a separate PostgREST call. Two overlapping runs (the Netlify daily
-- cron and an hourly pg_cron, for example) both read the same rows before either
-- marked them, and each run's opening sweep reset the other's in-flight rows to
-- 'pending' because the sweep keyed on scheduled_for. Replayed against Postgres
-- with two overlapping runs, 200 due emails produced 391 sends.
--
-- claim_due_emails() takes the rows in one statement with FOR UPDATE SKIP LOCKED,
-- so a row belongs to exactly one run. The lease is claimed_at, not
-- scheduled_for: a claim older than 15 minutes cannot belong to a live run
-- (edge functions stop after 150 s, or 400 s on paid plans), so it is retaken.
-- attempts is incremented by the claim itself.
--
-- Tracks (seller, buyer, both, investor, general: the template_id prefix) let
-- the Node sender take over one track at a time. DRIP_NODE_TRACKS lists the
-- tracks Node owns; the Node runner claims only those (p_tracks) and the Deno
-- function claims everything else (p_skip_tracks). If the two settings ever
-- disagree, a row is still claimed by exactly one sender.
-- =============================================================================

ALTER TABLE public.scheduled_emails
  ADD COLUMN IF NOT EXISTS claimed_at TIMESTAMPTZ;

-- Rows left in 'sending' by the old code have no claimed_at; the function treats
-- them as stale, which is what the old sweep would eventually have done anyway.

CREATE INDEX IF NOT EXISTS scheduled_emails_sending_idx
  ON public.scheduled_emails (claimed_at)
  WHERE status = 'sending';

DROP FUNCTION IF EXISTS public.claim_due_emails(INTEGER);

CREATE OR REPLACE FUNCTION public.claim_due_emails(
  p_limit       INTEGER DEFAULT 50,
  p_tracks      TEXT[]  DEFAULT NULL,  -- claim only these tracks (NULL = all)
  p_skip_tracks TEXT[]  DEFAULT NULL   -- never claim these tracks
)
RETURNS SETOF UUID
LANGUAGE sql
SET search_path = ''
AS $$
  UPDATE public.scheduled_emails se
     SET status     = 'sending',
         attempts   = se.attempts + 1,
         claimed_at = now()
   WHERE se.id IN (
           SELECT c.id
             FROM public.scheduled_emails c
             JOIN public.campaign_steps cs ON cs.id = c.campaign_step_id
            WHERE c.attempts < c.max_attempts
              AND (
                    (c.status = 'pending' AND c.scheduled_for <= now())
                 OR (c.status = 'sending'
                     AND (c.claimed_at IS NULL OR c.claimed_at < now() - interval '15 minutes'))
                  )
              AND (p_tracks IS NULL      OR split_part(cs.template_id, '-', 1) = ANY (p_tracks))
              AND (p_skip_tracks IS NULL OR NOT (split_part(cs.template_id, '-', 1) = ANY (p_skip_tracks)))
            ORDER BY c.scheduled_for
            LIMIT greatest(p_limit, 0)
              FOR UPDATE OF c SKIP LOCKED
         )
  RETURNING se.id;
$$;

REVOKE ALL ON FUNCTION public.claim_due_emails(INTEGER, TEXT[], TEXT[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_due_emails(INTEGER, TEXT[], TEXT[]) TO service_role;


-- -----------------------------------------------------------------------------
-- Outcome of one send, recorded in one transaction. The Deno sender did this in
-- four PostgREST calls (row, lead step, next step lookup, next_email_at), and a
-- failure between them left the lead's next_email_at wrong. next_email_at is now
-- recomputed from the queue, the same way crm_resync_next_email() does it.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.mark_email_sent(p_id UUID, p_message_id TEXT)
RETURNS void
LANGUAGE sql
SET search_path = ''
AS $$
  WITH row_sent AS (
    UPDATE public.scheduled_emails se
       SET status = 'sent', ses_message_id = p_message_id, sent_at = now(), error_message = NULL
     WHERE se.id = p_id
    RETURNING se.lead_id, se.campaign_step_id
  )
  UPDATE public.leads l
     SET current_step  = cs.step_number,
         next_email_at = (
           SELECT MIN(q.scheduled_for)
             FROM public.scheduled_emails q
            WHERE q.lead_id = l.id AND q.status = 'pending' AND q.id <> p_id
         )
    FROM row_sent r
    JOIN public.campaign_steps cs ON cs.id = r.campaign_step_id
   WHERE l.id = r.lead_id;
$$;

-- p_final: no retries left (or the lead may no longer be emailed).
CREATE OR REPLACE FUNCTION public.mark_email_failed(p_id UUID, p_error TEXT, p_final BOOLEAN)
RETURNS void
LANGUAGE sql
SET search_path = ''
AS $$
  UPDATE public.scheduled_emails
     SET status        = CASE WHEN p_final THEN 'failed'::public.email_status ELSE 'pending'::public.email_status END,
         failed_at     = CASE WHEN p_final THEN now() END,
         error_message = left(p_error, 1000)
   WHERE id = p_id;
$$;

REVOKE ALL ON FUNCTION public.mark_email_sent(UUID, TEXT)             FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.mark_email_failed(UUID, TEXT, BOOLEAN)  FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.mark_email_sent(UUID, TEXT)            TO service_role;
GRANT EXECUTE ON FUNCTION public.mark_email_failed(UUID, TEXT, BOOLEAN) TO service_role;
