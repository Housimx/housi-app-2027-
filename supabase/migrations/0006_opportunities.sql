-- Dedicated HAZYA project only. Private negotiations, linked to records owned by the same broker.
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  contact_id uuid not null,
  property_id uuid,
  stage text not null default 'nuevo' check (stage in ('nuevo','calificado','visita','oferta','ganado','perdido')),
  next_step text check (next_step is null or length(btrim(next_step)) between 1 and 240),
  notes text check (notes is null or length(btrim(notes)) between 1 and 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint opportunity_contact_owner_fk foreign key (contact_id, owner_id)
    references public.contacts(id, owner_id) on delete cascade,
  constraint opportunity_property_owner_fk foreign key (property_id, owner_id)
    references public.properties(id, owner_id) on delete set null (property_id)
);
create index if not exists opportunities_owner_updated_idx on public.opportunities(owner_id, updated_at desc);
create index if not exists opportunities_owner_contact_idx on public.opportunities(owner_id, contact_id);
alter table public.opportunities enable row level security;
revoke all on public.opportunities from anon, authenticated;
grant select, insert, update, delete on public.opportunities to authenticated;
create policy opportunities_select_own on public.opportunities for select to authenticated using (owner_id = (select auth.uid()));
create policy opportunities_insert_own on public.opportunities for insert to authenticated with check (owner_id = (select auth.uid()));
create policy opportunities_update_own on public.opportunities for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy opportunities_delete_own on public.opportunities for delete to authenticated using (owner_id = (select auth.uid()));
