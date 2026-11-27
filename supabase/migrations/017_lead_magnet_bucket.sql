-- Private bucket for gated downloads (the buyer checklist PDF). No storage
-- policies are added, so only the service role used by edge functions can read it.
insert into storage.buckets (id, name, public)
values ('lead-magnets', 'lead-magnets', false)
on conflict (id) do update set public = false;
