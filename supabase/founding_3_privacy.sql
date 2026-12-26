-- Run right after the new front end is live: contact details leave the public profiles table.
begin;
insert into public.profile_private(profile_id, email, editor_note) select id, email, editor_note from public.profiles
  on conflict (profile_id) do update set email = coalesce(profile_private.email, excluded.email), editor_note = coalesce(nullif(profile_private.editor_note,''), excluded.editor_note);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare pid uuid;
begin
  insert into public.user_roles(user_id, role) select new.id, role from public.admin_allowlist where lower(email) = lower(new.email) on conflict do nothing;
  select p.id into pid from public.profiles p join public.profile_private v on v.profile_id = p.id where p.user_id is null and lower(v.email) = lower(new.email) limit 1;
  if pid is not null then
    update public.profiles set user_id = new.id where id = pid;
  else
    insert into public.profiles(user_id, slug) values (new.id, 'member-' || substr(md5(new.id::text),1,8)) returning id into pid;
    insert into public.profile_private(profile_id, email) values (pid, lower(new.email)) on conflict (profile_id) do update set email = excluded.email;
  end if;
  return new;
end $$;

-- researchers can attach an email to a draft they made, never to a member's page
create policy pp_research on public.profile_private for insert with check (has_role('researcher') and exists(select 1 from profiles p where p.id = profile_id and p.status = 'draft' and p.user_id is null));

alter table public.profiles drop column email, drop column editor_note;

update public.profiles set category = m.b from (values ('Politics & Public Service','Politics & Elected Public Service'),('Nonprofit & Advocacy','Nonprofit & Community Leadership'),('Media & Entertainment','Arts, Media & Entertainment'),('Technology & Engineering','Technology, Engineering & Innovation')) m(a,b) where category = m.a;
update public.profiles set categories = array[category] where coalesce(category,'') <> '' and coalesce(cardinality(categories),0) = 0;
commit;
