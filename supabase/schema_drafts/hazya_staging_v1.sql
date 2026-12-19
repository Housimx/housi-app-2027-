-- HAZYA STAGING SCHEMA — applied ONLY in dedicated HAZYA project vkjsvsyuzcxvxuzfvffv.
-- Supabase migration: 20261209082417_hazya_staging_profiles_property_intelligence_rls_quotas.
-- Read-only repository snapshot of the deployed schema; DO NOT apply again blindly.
-- A separate composite FK index was applied by migration hazya_property_details_composite_fk_index.
-- NEVER run on HOUSI Creative Brain.
begin;

-- Property-owner integrity: prevents a user from linking their detail or
-- comparable records to another user's property, even with their own owner_id.
create unique index if not exists properties_id_owner_unique
  on public.properties(id, owner_id);

create table if not exists public.broker_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '' check (length(display_name) <= 160),
  company_name text not null default '' check (length(company_name) <= 160),
  primary_market text not null default '' check (length(primary_market) <= 120),
  specialization text not null default '' check (length(specialization) <= 160),
  preferred_tone text not null default 'profesional'
    check (preferred_tone in ('profesional','cercano','directo')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.property_details (
  property_id uuid primary key,
  owner_id uuid not null,
  property_type text check (property_type is null or length(property_type) <= 80),
  area_sqm numeric(12,2) check (area_sqm is null or area_sqm > 0),
  bedrooms smallint check (bedrooms is null or bedrooms between 0 and 50),
  bathrooms smallint check (bathrooms is null or bathrooms between 0 and 50),
  monthly_rent_estimate_mxn numeric(15,2)
    check (monthly_rent_estimate_mxn is null or monthly_rent_estimate_mxn >= 0),
  photo_count integer check (photo_count is null or photo_count between 0 and 300),
  has_commercial_permission boolean not null default false,
  documentation_declared boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint details_match_owned_property foreign key(property_id, owner_id)
    references public.properties(id, owner_id) on delete cascade
);
create index if not exists details_owner_idx on public.property_details(owner_id);

create table if not exists public.property_comparables (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null,
  owner_id uuid not null,
  label text not null check (length(btrim(label)) between 1 and 160),
  source_label text not null check (length(btrim(source_label)) between 3 and 300),
  source_url text check (source_url is null or length(source_url) <= 1000),
  source_kind text not null default 'user_provided'
    check (source_kind in ('user_provided', 'provider_listing')),
  price_mxn numeric(15,2) not null check (price_mxn > 0),
  area_sqm numeric(12,2) not null check (area_sqm > 0),
  observed_on date not null default current_date,
  notes text not null default '' check (length(notes) <= 500),
  created_at timestamptz not null default now(),
  constraint comparables_match_owned_property foreign key(property_id, owner_id)
    references public.properties(id, owner_id) on delete cascade
);
-- Every comparable is stored once per property, evidence label and observed price.
-- Changed prices are retained as a new observation rather than rewriting old data.
create unique index if not exists comparables_evidence_unique
  on public.property_comparables(property_id, owner_id, source_label, price_mxn, area_sqm);

create index if not exists comparables_owner_property_idx
  on public.property_comparables(owner_id, property_id, observed_on desc);

-- API quota is enforced with unique daily slots. A user can consume only four
-- AI analysis slots and twelve inventory reads per UTC calendar day.
-- No UPDATE or DELETE for clients: they cannot reset their usage.
-- This is a staging control, not a replacement for API billing hard limits.
create table if not exists public.hazya_api_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  feature text not null check (feature in ('ai', 'inventory')),
  day_utc date not null default (now() at time zone 'UTC')::date,
  slot smallint not null check(
    (feature = 'ai' and slot between 1 and 4) or
    (feature = 'inventory' and slot between 1 and 12)
  ),
  created_at timestamptz not null default now(),
  primary key(user_id, feature, day_utc, slot)
);
create index if not exists hazya_api_usage_user_day_idx
  on public.hazya_api_usage(user_id, day_utc desc);

alter table public.broker_profiles enable row level security;
alter table public.property_details enable row level security;
alter table public.property_comparables enable row level security;
alter table public.hazya_api_usage enable row level security;

revoke all on public.broker_profiles from anon, authenticated;
revoke all on public.property_details from anon, authenticated;
revoke all on public.property_comparables from anon, authenticated;
revoke all on public.hazya_api_usage from anon, authenticated;

grant select, insert, update, delete on public.broker_profiles to authenticated;
grant select, insert, update, delete on public.property_details to authenticated;
grant select, insert, update, delete on public.property_comparables to authenticated;
grant select, insert on public.hazya_api_usage to authenticated;

create policy broker_profiles_read on public.broker_profiles for select to authenticated
  using (user_id = (select auth.uid()));
create policy broker_profiles_create on public.broker_profiles for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy broker_profiles_update on public.broker_profiles for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy broker_profiles_delete on public.broker_profiles for delete to authenticated
  using (user_id = (select auth.uid()));

create policy property_details_read on public.property_details for select to authenticated
  using (owner_id = (select auth.uid()));
create policy property_details_create on public.property_details for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy property_details_update on public.property_details for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
create policy property_details_delete on public.property_details for delete to authenticated
  using (owner_id = (select auth.uid()));

create policy property_comparables_read on public.property_comparables for select to authenticated
  using (owner_id = (select auth.uid()));
create policy property_comparables_create on public.property_comparables for insert to authenticated
  with check (owner_id = (select auth.uid()) and source_kind = 'user_provided');
create policy property_comparables_update on public.property_comparables for update to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()) and source_kind = 'user_provided');
create policy property_comparables_delete on public.property_comparables for delete to authenticated
  using (owner_id = (select auth.uid()));

create policy hazya_usage_read on public.hazya_api_usage for select to authenticated
  using (user_id = (select auth.uid()));
create policy hazya_usage_consume on public.hazya_api_usage for insert to authenticated
  with check (
    user_id = (select auth.uid()) and
    day_utc = (now() at time zone 'UTC')::date
  );

commit;
