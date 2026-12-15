-- HBCU Achievers · database schema (Supabase / Postgres)
-- Run once in the Supabase SQL editor. Safe to re-run (idempotent where practical).

create extension if not exists pgcrypto;

-- ---------- enums ----------
do $$ begin
  create type profile_status as enum ('draft','submitted','in_review','changes_requested','approved','published','rejected');
exception when duplicate_object then null; end $$;
do $$ begin
  create type pipeline_stage as enum ('identify','verify','catalog','invite','approve','review','publish');
exception when duplicate_object then null; end $$;
do $$ begin
  create type staff_role as enum ('admin','editor','researcher');
exception when duplicate_object then null; end $$;

-- ---------- staff roles ----------
create table if not exists public.user_roles (
  user_id uuid references auth.users on delete cascade,
  role staff_role not null,
  created_at timestamptz default now(),
  primary key (user_id, role)
);
-- emails that become admins automatically on first sign-in
create table if not exists public.admin_allowlist (email text primary key, role staff_role not null default 'admin');
insert into public.admin_allowlist(email, role) values
  ('rod@leooperations.com','admin'), ('chris@voteinfluencers.com','admin')
on conflict do nothing;

create or replace function public.is_staff(uid uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.user_roles where user_id = uid);
$$;
create or replace function public.is_admin(uid uuid default auth.uid()) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.user_roles where user_id = uid and role = 'admin');
$$;

-- ---------- profiles ----------
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users on delete set null,
  slug text unique,
  email text,
  full_name text not null default '',
  headline text default '',
  about text default '',
  school text default '',
  affiliation text default 'Alumnus / Alumna',
  class_year text default '',
  organization text default '',
  category text default '',
  career_level text default '',
  city text default '',
  state text default '',
  business text default '',
  website text default '',
  linkedin text default '',
  photo_url text default '',
  mentor boolean default false,
  show_email boolean default false,
  status profile_status not null default 'draft',
  editor_note text default '',
  verified boolean default false,
  is_honoree boolean default false,
  honoree_year int,
  membership_status text not null default 'none', -- none | active | expired | comped
  membership_expires date,
  submitted_at timestamptz,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists profiles_status_idx on public.profiles(status);

create table if not exists public.legacy_entries (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles on delete cascade,
  kind text default '',      -- Campus, Career, Founder, Honor, Now...
  title text not null,
  detail text default '',
  year text default '',
  position int default 0
);
create table if not exists public.honors (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles on delete cascade,
  title text not null,
  year text default ''
);

-- ---------- talent discovery pipeline ----------
create table if not exists public.candidates (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  current_role text default '',
  school text default '',
  city text default '',
  state text default '',
  category text default '',
  career_level text default '',
  email text default '',
  sources text default '',
  notes text default '',
  stage pipeline_stage not null default 'identify',
  owner uuid references auth.users on delete set null,
  invited_at timestamptz,
  profile_id uuid references public.profiles on delete set null,
  created_by uuid references auth.users on delete set null default auth.uid(),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ---------- nominations (public can submit) ----------
create table if not exists public.nominations (
  id uuid primary key default gen_random_uuid(),
  nominee text not null,
  award text default '',
  school text default '',
  nominee_role text default '',
  why text default '',
  nominator_name text default '',
  nominator_email text default '',
  status text not null default 'new', -- new | converted | declined
  candidate_id uuid references public.candidates on delete set null,
  created_at timestamptz default now()
);

-- ---------- social layer ----------
create table if not exists public.connections (
  id uuid primary key default gen_random_uuid(),
  requester uuid references public.profiles on delete cascade,
  addressee uuid references public.profiles on delete cascade,
  kind text not null default 'connect', -- connect | mentorship
  message text default '',
  status text not null default 'pending', -- pending | accepted | declined
  created_at timestamptz default now(),
  unique (requester, addressee, kind)
);
create table if not exists public.yearbook_signatures (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles on delete cascade,
  author_profile uuid references public.profiles on delete set null,
  author_name text not null default '',
  body text not null check (char_length(body) <= 240),
  status text not null default 'pending', -- pending | approved | hidden
  created_at timestamptz default now()
);
create table if not exists public.profile_views (
  id bigint generated always as identity primary key,
  profile_id uuid references public.profiles on delete cascade,
  viewer uuid references auth.users on delete set null default auth.uid(),
  source text default 'profile', -- profile | search
  created_at timestamptz default now()
);
create index if not exists profile_views_pid_idx on public.profile_views(profile_id, created_at);

-- ---------- directory + events ----------
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles on delete cascade,
  name text not null, category text default '', city text default '', blurb text default '', url text default '',
  status text not null default 'pending', -- pending | approved | hidden
  created_at timestamptz default now()
);
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null, city text default '', kind text default '', starts_at timestamptz, details text default '',
  published boolean default false, created_at timestamptz default now()
);

-- ---------- audit log ----------
create table if not exists public.audit_log (
  id bigint generated always as identity primary key,
  actor uuid default auth.uid(),
  action text not null,
  target text default '',
  detail jsonb default '{}',
  created_at timestamptz default now()
);

-- ======================================================================
-- triggers
-- ======================================================================
create or replace function public.touch_updated() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated();
drop trigger if exists candidates_touch on public.candidates;
create trigger candidates_touch before update on public.candidates for each row execute function public.touch_updated();

-- members can only move their profile between draft and submitted, and can't touch staff-owned fields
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
  if old.status = 'published' and (new.headline, new.about, new.full_name, new.school, new.photo_url) is distinct from (old.headline, old.about, old.full_name, old.school, old.photo_url) then
    new.status = 'submitted'; new.submitted_at = now();
  end if;
  new.verified = old.verified; new.is_honoree = old.is_honoree; new.honoree_year = old.honoree_year;
  new.membership_status = old.membership_status; new.membership_expires = old.membership_expires;
  new.editor_note = old.editor_note; new.user_id = old.user_id;
  if old.published_at is not null or new.slug is null then new.slug = old.slug; end if;
  return new;
end $$;
drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before update on public.profiles for each row execute function public.guard_profile();

-- new sign-up: grant allowlisted roles, claim a matching unclaimed profile or create a draft
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare pid uuid; base text;
begin
  insert into public.user_roles(user_id, role)
    select new.id, role from public.admin_allowlist where lower(email) = lower(new.email)
  on conflict do nothing;
  select id into pid from public.profiles where user_id is null and lower(email) = lower(new.email) limit 1;
  if pid is not null then
    update public.profiles set user_id = new.id where id = pid;
  else
    base := regexp_replace(lower(split_part(new.email,'@',1)), '[^a-z0-9]+', '-', 'g');
    insert into public.profiles(user_id, email, slug) values (new.id, new.email, base || '-' || substr(new.id::text,1,6));
  end if;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

-- ======================================================================
-- row-level security
-- ======================================================================
alter table public.user_roles enable row level security;
alter table public.admin_allowlist enable row level security;
alter table public.profiles enable row level security;
alter table public.legacy_entries enable row level security;
alter table public.honors enable row level security;
alter table public.candidates enable row level security;
alter table public.nominations enable row level security;
alter table public.connections enable row level security;
alter table public.yearbook_signatures enable row level security;
alter table public.profile_views enable row level security;
alter table public.businesses enable row level security;
alter table public.events enable row level security;
alter table public.audit_log enable row level security;

-- helper: the caller's own profile id
create or replace function public.my_profile() returns uuid
language sql stable security definer set search_path = public as $$
  select id from public.profiles where user_id = auth.uid() limit 1;
$$;

do $$ declare t text; begin
  -- drop old policies so the file can be re-run
  for t in select policyname || ' on ' || schemaname || '.' || tablename from pg_policies where schemaname = 'public' loop
    execute 'drop policy if exists ' || split_part(t,' on ',1) || ' on ' || split_part(t,' on ',2);
  end loop;
end $$;

create policy roles_self on public.user_roles for select using (user_id = auth.uid() or public.is_staff());
create policy roles_admin on public.user_roles for all using (public.is_admin()) with check (public.is_admin());
create policy allow_admin on public.admin_allowlist for all using (public.is_admin()) with check (public.is_admin());

create policy prof_public on public.profiles for select using (status = 'published' or user_id = auth.uid() or public.is_staff());
create policy prof_own_upd on public.profiles for update using (user_id = auth.uid() or public.is_staff());
create policy prof_staff_ins on public.profiles for insert with check (public.is_staff());
create policy prof_staff_del on public.profiles for delete using (public.is_admin());

create policy leg_read on public.legacy_entries for select using (exists(select 1 from public.profiles p where p.id = profile_id and (p.status='published' or p.user_id=auth.uid() or public.is_staff())));
create policy leg_write on public.legacy_entries for all using (profile_id = public.my_profile() or public.is_staff()) with check (profile_id = public.my_profile() or public.is_staff());
create policy hon_read on public.honors for select using (exists(select 1 from public.profiles p where p.id = profile_id and (p.status='published' or p.user_id=auth.uid() or public.is_staff())));
create policy hon_write on public.honors for all using (profile_id = public.my_profile() or public.is_staff()) with check (profile_id = public.my_profile() or public.is_staff());

create policy cand_staff on public.candidates for all using (public.is_staff()) with check (public.is_staff());

create policy nom_insert on public.nominations for insert with check (true);
create policy nom_staff on public.nominations for select using (public.is_staff());
create policy nom_staff_upd on public.nominations for update using (public.is_staff());

create policy conn_read on public.connections for select using (requester = public.my_profile() or addressee = public.my_profile() or public.is_staff());
create policy conn_ins on public.connections for insert with check (requester = public.my_profile());
create policy conn_upd on public.connections for update using (addressee = public.my_profile() or requester = public.my_profile());

create policy yb_read on public.yearbook_signatures for select using (status = 'approved' or profile_id = public.my_profile() or author_profile = public.my_profile() or public.is_staff());
create policy yb_ins on public.yearbook_signatures for insert with check (auth.uid() is not null and author_profile = public.my_profile());
create policy yb_mod on public.yearbook_signatures for update using (profile_id = public.my_profile() or public.is_staff());

create policy pv_ins on public.profile_views for insert with check (true);
create policy pv_read on public.profile_views for select using (profile_id = public.my_profile() or public.is_staff());

create policy biz_read on public.businesses for select using (status = 'approved' or profile_id = public.my_profile() or public.is_staff());
create policy biz_own on public.businesses for insert with check (profile_id = public.my_profile() or public.is_staff());
create policy biz_upd on public.businesses for update using (profile_id = public.my_profile() or public.is_staff());

create policy ev_read on public.events for select using (published or public.is_staff());
create policy ev_staff on public.events for all using (public.is_staff()) with check (public.is_staff());

create policy audit_staff on public.audit_log for select using (public.is_staff());
create policy audit_ins on public.audit_log for insert with check (public.is_staff());

-- member stats without exposing who viewed
create or replace function public.my_stats() returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'views_7d', (select count(*) from profile_views where profile_id = my_profile() and source='profile' and created_at > now() - interval '7 days'),
    'views_30d', (select count(*) from profile_views where profile_id = my_profile() and source='profile' and created_at > now() - interval '30 days'),
    'search_7d', (select count(*) from profile_views where profile_id = my_profile() and source='search' and created_at > now() - interval '7 days'),
    'connections', (select count(*) from connections where (requester = my_profile() or addressee = my_profile()) and status='accepted'),
    'pending', (select count(*) from connections where addressee = my_profile() and status='pending'),
    'signatures', (select count(*) from yearbook_signatures where profile_id = my_profile() and status='pending')
  );
$$;

-- staff dashboard numbers
create or replace function public.desk_stats() returns json
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff() then return null; end if;
  return json_build_object(
    'published', (select count(*) from profiles where status='published'),
    'review', (select count(*) from profiles where status in ('submitted','in_review')),
    'members', (select count(*) from profiles where membership_status in ('active','comped')),
    'candidates', (select count(*) from candidates),
    'nominations_new', (select count(*) from nominations where status='new'),
    'stages', (select json_object_agg(stage, n) from (select stage, count(*) n from candidates group by stage) s)
  );
end $$;

-- ======================================================================
-- storage: profile photos
-- ======================================================================
insert into storage.buckets (id, name, public) values ('photos','photos', true) on conflict (id) do nothing;
drop policy if exists photos_read on storage.objects;
drop policy if exists photos_write on storage.objects;
drop policy if exists photos_update on storage.objects;
create policy photos_read on storage.objects for select using (bucket_id = 'photos');
create policy photos_write on storage.objects for insert with check (bucket_id = 'photos' and auth.uid() is not null and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));
create policy photos_update on storage.objects for update using (bucket_id = 'photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));

-- staff: grant a role by email (works whether or not they have signed up yet)
create or replace function public.grant_role(target_email text, r staff_role) returns text
language plpgsql security definer set search_path = public, auth as $$
declare uid uuid;
begin
  if not public.is_admin() then raise exception 'admins only'; end if;
  insert into public.admin_allowlist(email, role) values (lower(target_email), r) on conflict (email) do update set role = excluded.role;
  select id into uid from auth.users where lower(email) = lower(target_email);
  if uid is not null then insert into public.user_roles(user_id, role) values (uid, r) on conflict do nothing; return 'granted'; end if;
  return 'pending';
end $$;
create or replace function public.team() returns table(email text, role staff_role, joined boolean)
language sql stable security definer set search_path = public, auth as $$
  select a.email, a.role, exists(select 1 from auth.users u where lower(u.email) = a.email)
  from public.admin_allowlist a where public.is_staff() order by a.email;
$$;
