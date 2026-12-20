-- Apply only to the dedicated HAZYA project after review; never to the presale site.
-- Preserve existing tasks. A property reference and an unsent draft are optional.
create unique index if not exists properties_id_owner_unique on public.properties(id, owner_id);

alter table public.followup_tasks
  add column if not exists property_id uuid,
  add column if not exists draft_message text;

alter table public.followup_tasks
  add constraint followup_property_owner_fk foreign key (property_id, owner_id)
  references public.properties(id, owner_id) on delete set null (property_id);

alter table public.followup_tasks
  add constraint followup_draft_length check (draft_message is null or length(draft_message) between 1 and 2000);

create index if not exists followup_tasks_owner_property_idx on public.followup_tasks(owner_id, property_id);

-- Existing authenticated-only grants and auth.uid() RLS policies from 0003 remain in force.
