-- Profile v2: photo story, featured work, Achiever Card settings, skills, links, member numbers.
begin;

alter table public.profiles
  add column if not exists card_photo_url text default '',
  add column if not exists card_theme text default 'crimson',
  add column if not exists card_pos text default '50% 22%',
  add column if not exists skills text[] default '{}',
  add column if not exists socials jsonb default '{}'::jsonb;

create sequence if not exists public.profiles_member_no_seq;
alter table public.profiles add column if not exists member_no int;
alter table public.profiles alter column member_no set default nextval('public.profiles_member_no_seq');
-- founder is No. 1, everyone else in the order they joined
with o as (select id, row_number() over (order by (slug = 'christopher-smith') desc, created_at, slug) n from public.profiles)
update public.profiles p set member_no = o.n from o where o.id = p.id and p.member_no is null;
select setval('public.profiles_member_no_seq', greatest((select coalesce(max(member_no), 0) from public.profiles), 1));
create unique index if not exists profiles_member_no_key on public.profiles(member_no);

create table if not exists public.profile_media (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles on delete cascade,
  url text not null,
  caption text default '',
  year text default '',
  w int, h int,
  position int default 0,
  created_at timestamptz default now()
);
create index if not exists profile_media_profile on public.profile_media(profile_id, position);

create table if not exists public.profile_features (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles on delete cascade,
  kind text not null default 'article',   -- article | press | video | podcast | book | tv | award | talk | website
  title text not null,
  outlet text default '',
  url text default '',
  image_url text default '',
  date text default '',
  blurb text default '',
  position int default 0,
  created_at timestamptz default now()
);
create index if not exists profile_features_profile on public.profile_features(profile_id, position);

alter table public.profile_media enable row level security;
alter table public.profile_features enable row level security;
drop policy if exists media_read on public.profile_media;
drop policy if exists media_write on public.profile_media;
drop policy if exists feat_read on public.profile_features;
drop policy if exists feat_write on public.profile_features;
create policy media_read on public.profile_media for select using (exists(select 1 from public.profiles p where p.id = profile_id and (p.status='published' or p.user_id=auth.uid() or public.is_staff())));
create policy media_write on public.profile_media for all using (profile_id = public.my_profile() or public.is_staff()) with check (profile_id = public.my_profile() or public.is_staff());
create policy feat_read on public.profile_features for select using (exists(select 1 from public.profiles p where p.id = profile_id and (p.status='published' or p.user_id=auth.uid() or public.is_staff())));
create policy feat_write on public.profile_features for all using (profile_id = public.my_profile() or public.is_staff()) with check (profile_id = public.my_profile() or public.is_staff());
grant select on public.profile_media, public.profile_features to anon, authenticated;
grant insert, update, delete on public.profile_media, public.profile_features to authenticated;

-- members can remove their own uploads
drop policy if exists photos_delete on storage.objects;
create policy photos_delete on storage.objects for delete using (bucket_id = 'photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));

commit;
