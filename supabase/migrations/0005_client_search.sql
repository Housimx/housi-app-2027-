-- Dedicated HAZYA database only. Apply after 0004 in a reviewed staging migration.
-- One current search profile per contact, owned by the same broker.
create unique index if not exists contacts_id_owner_unique on public.contacts(id, owner_id);

create table if not exists public.client_searches (
  contact_id uuid primary key,
  owner_id uuid not null,
  city text check (city is null or length(btrim(city)) between 1 and 120),
  max_price_mxn numeric(15,2) check (max_price_mxn is null or max_price_mxn > 0),
  min_bedrooms smallint check (min_bedrooms is null or min_bedrooms between 0 and 50),
  updated_at timestamptz not null default now(),
  constraint client_search_contact_owner_fk foreign key(contact_id, owner_id)
    references public.contacts(id, owner_id) on delete cascade,
  constraint client_search_has_criterion check (
    city is not null or max_price_mxn is not null or min_bedrooms is not null
  )
);
create index if not exists client_searches_owner_idx on public.client_searches(owner_id);

alter table public.client_searches enable row level security;
revoke all on public.client_searches from anon, authenticated;
grant select, insert, update, delete on public.client_searches to authenticated;
create policy client_searches_select_own on public.client_searches for select to authenticated
  using (owner_id = (select auth.uid()));
create policy client_searches_insert_own on public.client_searches for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy client_searches_update_own on public.client_searches for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
create policy client_searches_delete_own on public.client_searches for delete to authenticated
  using (owner_id = (select auth.uid()));
