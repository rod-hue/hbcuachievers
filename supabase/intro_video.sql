-- 60-second intro videos on profiles
alter table public.profiles
  add column if not exists intro_url text,
  add column if not exists intro_poster text,
  add column if not exists intro_secs numeric,
  add column if not exists intro_kind text check (intro_kind in ('file','youtube')),
  add column if not exists intro_vtt text;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('intros','intros', true, 52428800, array['video/mp4','video/webm','video/quicktime'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists intros_read on storage.objects;
drop policy if exists intros_write on storage.objects;
drop policy if exists intros_update on storage.objects;
drop policy if exists intros_delete on storage.objects;
create policy intros_read on storage.objects for select using (bucket_id = 'intros');
create policy intros_write on storage.objects for insert with check (bucket_id = 'intros' and auth.uid() is not null and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));
create policy intros_update on storage.objects for update using (bucket_id = 'intros' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));
create policy intros_delete on storage.objects for delete using (bucket_id = 'intros' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));

-- a new intro on a published profile goes back to review, like a new photo
create or replace function public.guard_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if; -- server-side (sign-up trigger, SQL editor)
  if public.is_staff() then
    if new.status = 'published' and old.status is distinct from 'published' then new.published_at = now(); end if;
    return new;
  end if;
  if new.status not in ('draft','submitted') then new.status = old.status; end if;
  if new.status = 'submitted' and old.status is distinct from 'submitted' then new.submitted_at = now(); end if;
  -- an edit to a published profile goes back to review
  if old.status = 'published' and (new.headline, new.about, new.full_name, new.school, new.photo_url, new.intro_url) is distinct from (old.headline, old.about, old.full_name, old.school, old.photo_url, old.intro_url) then
    new.status = 'submitted'; new.submitted_at = now();
  end if;
  new.verified = old.verified; new.is_honoree = old.is_honoree; new.honoree_year = old.honoree_year;
  new.membership_status = old.membership_status; new.membership_expires = old.membership_expires;
  new.editor_note = old.editor_note; new.user_id = old.user_id;
  if old.published_at is not null or new.slug is null then new.slug = old.slug; end if;
  return new;
end $$;
