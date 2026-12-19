-- Applied to dedicated HAZYA Supabase project vkjsvsyuzcxvxuzfvffv.
-- Migration: hazya_owner_scoped_followup_tasks.
-- Never apply to HOUSI Creative Brain.
create unique index if not exists contacts_id_owner_unique on public.contacts(id,owner_id);
create table if not exists public.followup_tasks (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id) on delete cascade,
 contact_id uuid not null,
 title text not null check (length(btrim(title)) between 1 and 180),
 status text not null default 'open' check (status in ('open','done')),
 due_at timestamptz not null default now(),
 created_at timestamptz not null default now(),
 constraint task_contact_owner_fk foreign key(contact_id,owner_id)
  references public.contacts(id,owner_id) on delete cascade
);
create index if not exists followup_tasks_owner_due_idx on public.followup_tasks(owner_id,status,due_at);
alter table public.followup_tasks enable row level security;
revoke all on public.followup_tasks from anon,authenticated;
grant select,insert,update,delete on public.followup_tasks to authenticated;
create policy tasks_select_own on public.followup_tasks for select to authenticated using(owner_id=(select auth.uid()));
create policy tasks_insert_own on public.followup_tasks for insert to authenticated with check(owner_id=(select auth.uid()));
create policy tasks_update_own on public.followup_tasks for update to authenticated using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
create policy tasks_delete_own on public.followup_tasks for delete to authenticated using(owner_id=(select auth.uid()));