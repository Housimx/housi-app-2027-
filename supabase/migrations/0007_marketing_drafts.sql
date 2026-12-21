-- Dedicated HAZYA project only. Copy drafts based on the broker's own property facts.
create table if not exists public.marketing_drafts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  property_id uuid not null,
  channel text not null check (channel in ('ficha','redes','whatsapp')),
  body text not null check (length(btrim(body)) between 1 and 3000),
  source_title text not null,
  source_city text not null,
  source_price_mxn numeric(15,2) not null check (source_price_mxn >= 0),
  source_captured_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint marketing_property_owner_fk foreign key (property_id, owner_id)
    references public.properties(id, owner_id) on delete cascade,
  constraint marketing_source_title_length check (length(btrim(source_title)) between 1 and 160),
  constraint marketing_source_city_length check (length(btrim(source_city)) between 1 and 120)
);
create index if not exists marketing_drafts_owner_updated_idx on public.marketing_drafts(owner_id, updated_at desc);
alter table public.marketing_drafts enable row level security;
revoke all on public.marketing_drafts from anon, authenticated;
grant select, insert, update, delete on public.marketing_drafts to authenticated;
create policy marketing_drafts_select_own on public.marketing_drafts for select to authenticated using (owner_id = (select auth.uid()));
create policy marketing_drafts_insert_own on public.marketing_drafts for insert to authenticated with check (owner_id = (select auth.uid()));
create policy marketing_drafts_update_own on public.marketing_drafts for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy marketing_drafts_delete_own on public.marketing_drafts for delete to authenticated using (owner_id = (select auth.uid()));
