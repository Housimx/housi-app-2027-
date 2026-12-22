insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hazya-document-attachments', 'hazya-document-attachments', false, 10485760, array['application/pdf']);

-- Serialize upload authorization with deletion of the checklist entry.
create function public.hazya_lock_document_entry(object_name text)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform 1 from public.property_document_checklist d
  where d.owner_id = (select auth.uid())
    and object_name = d.owner_id::text || '/' || d.id::text || '/documento.pdf'
  for key share;
  return found;
end;
$$;
revoke all on function public.hazya_lock_document_entry(text) from public, anon, authenticated;
grant execute on function public.hazya_lock_document_entry(text) to authenticated;

create policy hazya_documents_insert on storage.objects
  for insert to authenticated with check (
    bucket_id = 'hazya-document-attachments'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and (select auth.jwt()->>'is_anonymous') is distinct from 'true'
    and public.hazya_lock_document_entry(name)
  );

create policy hazya_documents_select on storage.objects
  for select to authenticated using (
    bucket_id = 'hazya-document-attachments'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and (select auth.jwt()->>'is_anonymous') is distinct from 'true'
  );

create policy hazya_documents_delete on storage.objects
  for delete to authenticated using (
    bucket_id = 'hazya-document-attachments'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
    and (select auth.jwt()->>'is_anonymous') is distinct from 'true'
  );

-- Storage remains the source of truth. Never delete file bytes through SQL.
create function public.hazya_document_has_attachment(entry_id uuid)
returns boolean
language sql stable security invoker set search_path = ''
as $$
  select exists (
    select 1 from storage.objects o
    where o.bucket_id = 'hazya-document-attachments'
      and o.name = (select auth.uid()::text) || '/' || entry_id::text || '/documento.pdf'
  );
$$;
revoke all on function public.hazya_document_has_attachment(uuid) from public, anon, authenticated;
grant execute on function public.hazya_document_has_attachment(uuid) to authenticated;

create function public.hazya_require_document_attachment_removal()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if exists (
    select 1 from storage.objects o
    where o.bucket_id = 'hazya-document-attachments'
      and o.name = old.owner_id::text || '/' || old.id::text || '/documento.pdf'
  ) then
    raise exception using errcode = '23503', message = 'Remove the private attachment before deleting its checklist entry.';
  end if;
  return old;
end;
$$;
revoke all on function public.hazya_require_document_attachment_removal() from public, anon, authenticated;
create trigger hazya_document_attachment_before_delete
  before delete on public.property_document_checklist
  for each row execute function public.hazya_require_document_attachment_removal();
