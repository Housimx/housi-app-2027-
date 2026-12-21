-- Checklist metadata only. No files or document content are stored here.
create table public.property_document_checklist (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid(),
  property_id uuid not null,
  label text not null check (char_length(btrim(label)) between 1 and 120),
  status text not null default 'pending' check (status in ('pending', 'received', 'reviewed')),
  created_at timestamptz not null default now(),
  foreign key (property_id, owner_id) references public.properties(id, owner_id) on delete cascade
);

create index property_document_checklist_lookup on public.property_document_checklist
  (owner_id, property_id, created_at, id);

alter table public.property_document_checklist enable row level security;
revoke all on public.property_document_checklist from public, anon, authenticated;
grant select, delete on public.property_document_checklist to authenticated;
grant insert (property_id, label), update (label, status) on public.property_document_checklist to authenticated;

create policy property_document_checklist_own on public.property_document_checklist
  for all to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));
