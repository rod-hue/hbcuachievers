-- HBCU Achievers · Founding 1,000, national tour, Premium, institutions and privacy
-- Additive: safe to run while the previous version of the site is live.
begin;

/* ---------- helpers ---------- */
create or replace function public.has_role(variadic want text[]) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from user_roles where user_id = auth.uid() and (role = 'admin' or role::text = any(want)));
$$;

create table if not exists public.rate_hits (bucket text not null, who text not null, at timestamptz not null default now());
create index if not exists rate_hits_idx on public.rate_hits(bucket, who, at);
alter table public.rate_hits enable row level security;
create or replace function public.rate_ok(b text, max_hits int, mins int) returns boolean
language plpgsql security definer set search_path = public as $$
declare w text; n int;
begin
  w := md5(coalesce(split_part(nullif(current_setting('request.headers', true), '')::json->>'x-forwarded-for', ',', 1), 'direct') || b);
  delete from rate_hits where at < now() - interval '1 day';
  select count(*) into n from rate_hits where bucket = b and who = w and at > now() - make_interval(mins => mins);
  if n >= max_hits then return false; end if;
  insert into rate_hits(bucket, who) values (b, w); return true;
end $$;
revoke execute on function public.rate_ok(text,int,int) from public, anon, authenticated;

create or replace function public.audit_row() returns trigger
language plpgsql security definer set search_path = public as $$
declare n jsonb := '{}'; o jsonb := '{}'; d jsonb;
begin
  if auth.uid() is null then return coalesce(new, old); end if;
  if tg_op <> 'DELETE' then n := to_jsonb(new); end if;
  if tg_op <> 'INSERT' then o := to_jsonb(old); end if;
  select coalesce(jsonb_object_agg(k, jsonb_build_object('from', o->k, 'to', n->k)), '{}') into d
    from (select jsonb_object_keys(n || o) k) x where (n->k) is distinct from (o->k) and k not in ('updated_at','snapshot','created_at');
  if tg_op = 'UPDATE' and d = '{}' then return new; end if;
  insert into audit_log(actor, action, target, detail)
    values (auth.uid(), initcap(tg_op) || ' ' || tg_argv[0], coalesce((n || o)->>tg_argv[1], ''), d);
  return coalesce(new, old);
end $$;

/* ---------- settings an administrator can change without touching code ---------- */
create table if not exists public.site_settings (key text primary key, value jsonb not null, updated_at timestamptz default now());
alter table public.site_settings enable row level security;
create policy set_read on public.site_settings for select using (true);
create policy set_admin on public.site_settings for all using (is_admin()) with check (is_admin());
insert into public.site_settings(key, value) values
('campaign', jsonb_build_object(
  'edition', 2027, 'cap', 1000, 'at_large', 10, 'target', 10,
  'closes', '2027-04-30T23:59:59-04:00', 'cutoff_confirmed', false,
  'popup', true, 'remind_days', 7, 'countdown', true,
  'heading', 'The Founding 1,000: Your Story Belongs in Our Legacy',
  'message', 'Sign up before May 1, 2027, to be considered for selection in the 2027 Who''s Who of HBCU Achievers.',
  'closed_heading', 'Registration for the Founding 1,000 has closed',
  'closed_message', 'Thank you to everyone who registered or nominated someone. The selection committee is now reviewing candidates for the 2027 Who''s Who of HBCU Achievers.')),
('premium', jsonb_build_object('price', 199, 'checkout_url', '', 'portal_url', '', 'rotate_seconds', 8, 'per_view', 4))
on conflict (key) do nothing;

/* ---------- professional categories ---------- */
create table if not exists public.professions (
  id uuid primary key default gen_random_uuid(), name text not null unique, parent text default '', position int default 100, active boolean not null default true);
alter table public.professions enable row level security;
create policy prf_read on public.professions for select using (true);
create policy prf_admin on public.professions for all using (is_admin()) with check (is_admin());
insert into public.professions(name, position) select n, i*10 from unnest(array[
 'Education & Academia','Medicine & Healthcare','Law & Legal Services','Military & Veterans Affairs','Government & Public Policy',
 'Politics & Elected Public Service','Business & Entrepreneurship','Technology, Engineering & Innovation','Banking, Finance & Accounting',
 'Arts, Media & Entertainment','Sports & Athletics','Nonprofit & Community Leadership','Science & Research','Real Estate, Construction & Skilled Trades',
 'Faith & Ministry','Transportation & Logistics','Hospitality, Tourism & Culinary Arts','Agriculture & Environmental Sciences',
 'Human Resources & Organizational Leadership','Public Safety & Emergency Services']) with ordinality t(n,i) on conflict (name) do nothing;

/* ---------- institutions ---------- */
create table if not exists public.institutions (
  slug text primary key, name text not null unique, city text default '', state text default '', founded int, control text default '', level text default '',
  website text default '', aliases text[] not null default '{}', former_names text[] not null default '{}', history text default '',
  accreditor text default '', accreditation text default '', operating text not null default 'Operating', federal_hbcu boolean,
  eligible boolean not null default false, historical boolean not null default false, listed boolean not null default true,
  allocation int not null default 10 check (allocation between 0 and 1000), color text default '', updated_at timestamptz default now());
alter table public.institutions enable row level security;
create policy inst_read on public.institutions for select using (listed or is_staff());
create policy inst_write on public.institutions for all using (has_role('editor')) with check (has_role('editor'));
create trigger inst_audit after insert or update or delete on public.institutions for each row execute function audit_row('institution','name');

/* staff-only notes that sit beside a public record (verification source, planned dates, internal flags) */
create table if not exists public.staff_notes (entity text not null, ref text not null, data jsonb not null default '{}', updated_at timestamptz default now(), primary key (entity, ref));
alter table public.staff_notes enable row level security;
create policy sn_staff on public.staff_notes for all using (is_staff()) with check (is_staff());

/* ---------- profiles: new fields ---------- */
alter table public.profiles
  add column if not exists credentials text default '', add column if not exists degree text default '', add column if not exists employer text default '',
  add column if not exists categories text[] default '{}', add column if not exists other_schools text[] default '{}',
  add column if not exists accomplishments text default '', add column if not exists community text default '', add column if not exists memberships text default '',
  add column if not exists services text default '', add column if not exists speaking boolean default false,
  add column if not exists interests text[] default '{}', add column if not exists open_to_connect boolean default true,
  add column if not exists lat numeric(6,2), add column if not exists lng numeric(6,2),
  add column if not exists whos_who int[] not null default '{}', add column if not exists consent_publish timestamptz;

create table if not exists public.profile_private (
  profile_id uuid primary key references public.profiles(id) on delete cascade, email text, phone text default '', editor_note text default '', updated_at timestamptz default now());
create index if not exists pp_email on public.profile_private(lower(email));
alter table public.profile_private enable row level security;
create policy pp_read on public.profile_private for select using (profile_id = my_profile() or is_staff());
create policy pp_staff on public.profile_private for all using (has_role('editor','membership')) with check (has_role('editor','membership'));
insert into public.profile_private(profile_id, email, editor_note) select id, email, editor_note from public.profiles on conflict do nothing;

/* blocking and reporting */
create table if not exists public.blocks (blocker uuid not null default my_profile() references public.profiles(id) on delete cascade, blocked uuid not null references public.profiles(id) on delete cascade, created_at timestamptz default now(), primary key (blocker, blocked));
alter table public.blocks enable row level security;
create policy bl_own on public.blocks for all using (blocker = my_profile()) with check (blocker = my_profile());
create table if not exists public.reports (id uuid primary key default gen_random_uuid(), reporter uuid default my_profile() references public.profiles(id) on delete set null, profile_id uuid not null references public.profiles(id) on delete cascade, reason text not null, status text not null default 'open', created_at timestamptz default now());
alter table public.reports enable row level security;
create policy rp_ins on public.reports for insert with check (auth.uid() is not null and reporter = my_profile() and status = 'open');
create policy rp_staff on public.reports for select using (is_staff());
create policy rp_upd on public.reports for update using (has_role('editor')) with check (has_role('editor'));

create or replace function public.contact_email(pid uuid) returns text
language sql stable security definer set search_path = public as $$
  select pp.email from profiles p join profile_private pp on pp.profile_id = p.id
  where p.id = pid and p.show_email and p.status = 'published' and auth.uid() is not null
    and not exists(select 1 from blocks b where b.blocker = p.id and b.blocked = my_profile());
$$;

/* ---------- official awards ---------- */
create table if not exists public.award_recognitions (
  id uuid primary key default gen_random_uuid(), profile_id uuid not null references public.profiles(id) on delete cascade,
  year int not null, award text not null default 'HBCU Achiever Award', category text default '', description text default '', created_at timestamptz default now(),
  unique (profile_id, year, award));
alter table public.award_recognitions enable row level security;
create policy aw_read on public.award_recognitions for select using (is_staff() or exists(select 1 from profiles p where p.id = profile_id and p.status = 'published'));
create policy aw_admin on public.award_recognitions for all using (is_admin()) with check (is_admin());
insert into public.award_recognitions(profile_id, year) select id, honoree_year from public.profiles where is_honoree and honoree_year is not null on conflict do nothing;
create or replace function public.sync_awards() returns trigger language plpgsql security definer set search_path = public as $$
declare pid uuid := coalesce(new.profile_id, old.profile_id); y int;
begin
  select max(year) into y from award_recognitions where profile_id = pid;
  update profiles set is_honoree = y is not null, honoree_year = y where id = pid and (is_honoree, honoree_year) is distinct from (y is not null, y);
  return coalesce(new, old);
end $$;
create trigger aw_sync after insert or update or delete on public.award_recognitions for each row execute function sync_awards();
create trigger aw_audit after insert or update or delete on public.award_recognitions for each row execute function audit_row('award','award');

/* ---------- 2027 registrations ---------- */
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(), edition int not null default 2027, user_id uuid references auth.users(id) on delete set null,
  profile_id uuid references public.profiles(id) on delete set null, full_name text not null, email text not null, data jsonb not null default '{}',
  created_at timestamptz default now(), updated_at timestamptz default now());
create unique index if not exists app_once on public.applications(edition, lower(email));
alter table public.applications enable row level security;
create policy app_read on public.applications for select using (is_staff() or user_id = auth.uid() or (auth.uid() is not null and lower(email) = lower(auth.jwt()->>'email')));
create table if not exists public.application_drafts (user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade, data jsonb not null default '{}', updated_at timestamptz default now());
alter table public.application_drafts enable row level security;
create policy draft_own on public.application_drafts for all using (user_id = auth.uid()) with check (user_id = auth.uid());

/* ---------- candidates: the private research database ---------- */
alter table public.candidates alter column stage drop default;
alter table public.candidates alter column stage type text using case stage::text when 'identify' then 'identified' when 'verify' then 'review' when 'catalog' then 'verified' when 'invite' then 'invited' when 'approve' then 'accepted' when 'review' then 'profile_submitted' when 'publish' then 'published' else 'identified' end;
alter table public.candidates alter column stage set default 'identified';
alter table public.candidates add constraint candidates_stage_ok check (stage in ('identified','research','review','verified','approved','invited','accepted','profile_submitted','profile_approved','published','declined','incomplete','followup','unverified','archived'));
alter table public.candidates
  add column if not exists institution text references public.institutions(slug) on update cascade on delete set null,
  add column if not exists other_schools text[] default '{}', add column if not exists attendance text default '', add column if not exists class_year text default '',
  add column if not exists employer text default '', add column if not exists categories text[] default '{}', add column if not exists accomplishments text default '',
  add column if not exists links text default '', add column if not exists verified_facts text default '', add column if not exists unconfirmed text default '',
  add column if not exists recognition text default 'whos_who', add column if not exists response text default '', add column if not exists researched_on date,
  add column if not exists follow_up date, add column if not exists origin text not null default 'research', add column if not exists application_id uuid references public.applications(id) on delete set null;
create unique index if not exists cand_app on public.candidates(application_id) where application_id is not null;

create table if not exists public.evaluations (
  id uuid primary key default gen_random_uuid(), candidate_id uuid not null references public.candidates(id) on delete cascade, reviewer uuid not null default auth.uid() references auth.users(id) on delete cascade,
  scores jsonb not null default '{}', recommend text not null default 'undecided' check (recommend in ('yes','no','undecided')), note text default '', updated_at timestamptz default now(), unique (candidate_id, reviewer));
alter table public.evaluations enable row level security;
create policy ev_staff_read on public.evaluations for select using (is_staff());
create policy ev_mine on public.evaluations for all using (reviewer = auth.uid() and has_role('committee')) with check (reviewer = auth.uid() and has_role('committee'));

/* ---------- Who's Who editions and selections ---------- */
create table if not exists public.whos_who_editions (
  year int primary key, title text not null, subtitle text default '', cap int not null default 1000, at_large int not null default 10,
  status text not null default 'registration' check (status in ('registration','review','announced','archived')), archived_at timestamptz);
alter table public.whos_who_editions enable row level security;
create policy wwe_read on public.whos_who_editions for select using (true);
create policy wwe_admin on public.whos_who_editions for all using (is_admin()) with check (is_admin());
alter table public.whos_who_editions add constraint founding_cap check (year <> 2027 or cap <= 1000);
insert into public.whos_who_editions(year, title, subtitle) values (2027, 'The Founding 1,000', 'Inaugural Edition') on conflict do nothing;

create table if not exists public.whos_who_selections (
  id uuid primary key default gen_random_uuid(), edition int not null default 2027 references public.whos_who_editions(year),
  candidate_id uuid references public.candidates(id) on delete set null, profile_id uuid references public.profiles(id) on delete restrict,
  full_name text not null, email text default '', institution text references public.institutions(slug) on update cascade, at_large boolean not null default false, category text default '',
  status text not null default 'selected' check (status in ('selected','accepted','declined','published','withdrawn')),
  accepted_at timestamptz, profile_approved_at timestamptz, published_at timestamptz, snapshot jsonb, note text default '', created_at timestamptz default now(),
  check (at_large or institution is not null));
create unique index if not exists sel_cand on public.whos_who_selections(edition, candidate_id);
create unique index if not exists sel_prof on public.whos_who_selections(edition, profile_id);
create unique index if not exists sel_mail on public.whos_who_selections(edition, lower(email)) where email <> '';
alter table public.whos_who_selections enable row level security;
create policy sel_read on public.whos_who_selections for select using (is_staff() or profile_id = my_profile());
create policy sel_admin on public.whos_who_selections for all using (is_admin()) with check (is_admin());

create or replace function public.guard_selection() returns trigger language plpgsql security definer set search_path = public as $$
declare e record; used int; room int;
begin
  if tg_op = 'UPDATE' and new.status = 'published' and old.status = 'published' and new.snapshot is distinct from old.snapshot and not is_admin() then new.snapshot := old.snapshot; end if;
  if new.status in ('selected','accepted','published') then
    perform pg_advisory_xact_lock(7027, new.edition); -- one at a time, so two people can't take the last place together
    select * into e from whos_who_editions where year = new.edition;
    if e.status = 'archived' then raise exception 'The % edition is archived', new.edition; end if;
    select count(*) into used from whos_who_selections where edition = new.edition and status in ('selected','accepted','published') and id <> new.id;
    if used >= e.cap then raise exception 'All % places in the % edition are filled', e.cap, new.edition; end if;
    if new.at_large then
      select count(*) into used from whos_who_selections where edition = new.edition and at_large and status in ('selected','accepted','published') and id <> new.id;
      if used >= e.at_large then raise exception 'All % at-large places are filled', e.at_large; end if;
    else
      select allocation into room from institutions where slug = new.institution and eligible;
      if room is null then raise exception 'That institution is not marked eligible for this edition'; end if;
      select count(*) into used from whos_who_selections where edition = new.edition and institution = new.institution and not at_large and status in ('selected','accepted','published') and id <> new.id;
      if used >= room then raise exception 'That institution''s % places are filled. An administrator can change its allocation.', room; end if;
    end if;
  end if;
  if new.status = 'published' then
    if new.accepted_at is null or new.profile_approved_at is null then raise exception 'They have to accept the recognition and approve their profile first'; end if;
    if not exists(select 1 from profiles where id = new.profile_id and status = 'published') then raise exception 'Their profile has to be live first'; end if;
  end if;
  return new;
end $$;
create trigger sel_guard before insert or update on public.whos_who_selections for each row execute function guard_selection();
create or replace function public.sync_selection() returns trigger language plpgsql security definer set search_path = public as $$
declare pid uuid := coalesce(new.profile_id, old.profile_id);
begin
  if pid is not null then
    update profiles set whos_who = coalesce((select array_agg(edition order by edition) from whos_who_selections where profile_id = pid and status = 'published'), '{}') where id = pid;
  end if;
  if tg_op = 'UPDATE' and new.candidate_id is not null and new.status is distinct from old.status then
    update candidates set stage = case new.status when 'accepted' then 'accepted' when 'declined' then 'declined' when 'published' then 'published' else stage end where id = new.candidate_id;
  end if;
  return coalesce(new, old);
end $$;
create trigger sel_sync after insert or update or delete on public.whos_who_selections for each row execute function sync_selection();
create trigger sel_audit after insert or update or delete on public.whos_who_selections for each row execute function audit_row('Who''s Who selection','full_name');

-- the honoree does these two themselves
create or replace function public.respond_selection(sel uuid, accept boolean) returns text language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  update whos_who_selections set status = case when accept then 'accepted' else 'declined' end, accepted_at = case when accept then now() end
   where id = sel and profile_id = my_profile() and status in ('selected','accepted');
  if not found then raise exception 'Nothing is waiting on you'; end if;
  return case when accept then 'accepted' else 'declined' end;
end $$;
create or replace function public.approve_my_entry(sel uuid) returns text language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  update whos_who_selections set profile_approved_at = now() where id = sel and profile_id = my_profile() and status = 'accepted';
  if not found then raise exception 'Accept the recognition first'; end if;
  return 'approved';
end $$;
create or replace function public.publish_selection(sel uuid) returns text language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Only an administrator can publish official recognition'; end if;
  update whos_who_selections s set status = 'published', published_at = coalesce(s.published_at, now()),
    snapshot = coalesce(s.snapshot, (select jsonb_build_object('name', p.full_name, 'credentials', p.credentials, 'headline', p.headline, 'city', p.city, 'state', p.state, 'class_year', p.class_year,
      'school', p.school, 'category', p.category, 'level', p.career_level, 'statement', left(coalesce(nullif(p.accomplishments,''), p.about), 400), 'slug', p.slug,
      'photo', coalesce((select y.url from yearbook_photos y where y.profile_id = p.id and y.edition = s.edition and y.status = 'approved' limit 1), p.photo_url),
      'pos', (select y.pos from yearbook_photos y where y.profile_id = p.id and y.edition = s.edition and y.status = 'approved' limit 1)) from profiles p where p.id = s.profile_id))
   where id = sel;
  return 'published';
end $$;
-- what the public yearbook reads: published entries only, never notes or emails
create or replace function public.yearbook_entries(ed int) returns table(profile_id uuid, institution text, at_large boolean, category text, published_at timestamptz, snapshot jsonb)
language sql stable security definer set search_path = public as $$
  select s.profile_id, s.institution, s.at_large, s.category, s.published_at, s.snapshot from whos_who_selections s
  where s.edition = ed and s.status = 'published' order by s.institution nulls last, s.full_name;
$$;

/* yearbook portraits, reflections, editorial features */
create table if not exists public.yearbook_photos (
  id uuid primary key default gen_random_uuid(), profile_id uuid not null references public.profiles(id) on delete cascade, edition int not null default 2027,
  url text not null, w int, h int, pos jsonb not null default '{"x":50,"y":20,"z":1}', caption text default '', photographer text default '', rights boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','replace')), note text default '', created_at timestamptz default now(), unique (profile_id, edition));
alter table public.yearbook_photos enable row level security;
create policy yp_read on public.yearbook_photos for select using (is_staff() or profile_id = my_profile());
create policy yp_own on public.yearbook_photos for all using (profile_id = my_profile() or has_role('editor')) with check ((profile_id = my_profile() and rights) or has_role('editor'));
create or replace function public.guard_ybphoto() returns trigger language plpgsql security definer set search_path = public as $$
begin if auth.uid() is not null and not has_role('editor') then new.status := 'pending'; new.note := ''; end if; return new; end $$;
create trigger yp_guard before insert or update on public.yearbook_photos for each row execute function guard_ybphoto();
create table if not exists public.reflections (
  profile_id uuid not null references public.profiles(id) on delete cascade, edition int not null default 2027, answers jsonb not null default '{}', quote_ok boolean not null default false, updated_at timestamptz default now(), primary key (profile_id, edition));
alter table public.reflections enable row level security;
create policy rf_read on public.reflections for select using (is_staff() or profile_id = my_profile());
create policy rf_own on public.reflections for all using (profile_id = my_profile()) with check (profile_id = my_profile());
create table if not exists public.yearbook_features (
  id uuid primary key default gen_random_uuid(), edition int not null default 2027, profile_id uuid references public.profiles(id) on delete cascade, headline text not null, body text default '', quote text default '',
  quote_approved boolean not null default false, published boolean not null default false, position int default 0, created_at timestamptz default now(), check (quote = '' or not published or quote_approved));
alter table public.yearbook_features enable row level security;
create policy yf_read on public.yearbook_features for select using (published or is_staff());
create policy yf_ed on public.yearbook_features for all using (has_role('editor')) with check (has_role('editor'));

/* ---------- national networking tour ---------- */
create table if not exists public.tour_stops (
  slug text primary key, city text not null, state text not null, blurb text default '', lat numeric(6,2), lng numeric(6,2), position int default 100, published boolean not null default false,
  status text not null default 'Date & Venue To Be Announced' check (status in ('Proposed Tour Destination','Date & Venue To Be Announced','Date Confirmed','Registration Open','Registration Closed','Event Completed','Rescheduled','Cancelled')),
  starts_at timestamptz, venue text default '', address text default '', details text default '', register_url text default '', partners text[] default '{}', associations text[] default '{}', sponsors text[] default '{}',
  featured text[] default '{}', recap text default '', photos text[] default '{}', updated_at timestamptz default now(),
  constraint confirmed_needs_facts check (status not in ('Date Confirmed','Registration Open','Registration Closed') or (starts_at is not null and venue <> '')),
  constraint unconfirmed_has_no_date check (status not in ('Proposed Tour Destination','Date & Venue To Be Announced') or (starts_at is null and venue = '')));
alter table public.tour_stops enable row level security;
create policy ts_read on public.tour_stops for select using (published or is_staff());
create policy ts_write on public.tour_stops for all using (has_role('events')) with check (has_role('events'));
create trigger ts_audit after insert or update or delete on public.tour_stops for each row execute function audit_row('tour stop','city');
insert into public.tour_stops(slug, city, state, lat, lng, position, published, blurb) values
('atlanta','Atlanta','Georgia',33.75,-84.39,10,true,'A major center of HBCU culture, entrepreneurship, professional achievement and alumni engagement, with strong connections to the Atlanta University Center and HBCUs throughout the country.'),
('washington-dc','Washington, D.C. Metro','District of Columbia',38.91,-77.04,20,true,'A destination for professionals working in government, public policy, law, education, healthcare, technology, entrepreneurship and public service.'),
('charlotte','Charlotte','North Carolina',35.23,-80.84,30,true,'A growing center for banking, finance, healthcare, technology, entrepreneurship and professional services, with connections to numerous HBCUs throughout the Carolinas.'),
('raleigh-durham','Raleigh–Durham','North Carolina',35.88,-78.79,40,true,'A center of higher education, research, healthcare, technology and innovation, with an established HBCU presence and opportunities for professional collaboration.'),
('greensboro','Greensboro','North Carolina',36.07,-79.79,50,true,'A city deeply connected to HBCU history, education, civil rights, entrepreneurship and professional achievement.'),
('columbia','Columbia','South Carolina',34.00,-81.03,60,true,'A central gathering destination for HBCU alumni throughout South Carolina, with opportunities to engage professionals, educators, business owners and public servants.'),
('houston','Houston','Texas',29.76,-95.37,70,true,'A major metropolitan center for healthcare, engineering, energy, entrepreneurship, technology and professional services, with a significant HBCU presence.'),
('dallas-fort-worth','Dallas–Fort Worth','Texas',32.80,-96.95,80,true,'A major business and professional center offering opportunities to connect HBCU alumni across corporate leadership, entrepreneurship, technology, finance and healthcare.'),
('birmingham','Birmingham','Alabama',33.52,-86.80,90,true,'A city with deep historical and cultural connections to HBCUs, civil rights, healthcare, education, business and community leadership.'),
('new-orleans','New Orleans','Louisiana',29.95,-90.07,100,true,'A city with a distinguished HBCU heritage and a rich tradition of education, culture, entrepreneurship, healthcare and community engagement.')
on conflict do nothing;

/* ---------- interest forms, sponsors ---------- */
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(), kind text not null check (kind in ('tour_notify','tour_rsvp','tour_request','tour_partner','tour_sponsor','tour_alumni','premium','sponsor','event')),
  ref text default '', name text not null, email text not null, city text default '', org text default '', message text default '', consent boolean not null default false,
  user_id uuid default auth.uid(), status text not null default 'new' check (status in ('new','contacted','attended','closed')), created_at timestamptz default now());
create unique index if not exists inq_once on public.inquiries(kind, ref, lower(email));
alter table public.inquiries enable row level security;
create policy inq_staff on public.inquiries for select using (is_staff());
create policy inq_upd on public.inquiries for update using (has_role('events','membership','editor')) with check (has_role('events','membership','editor'));
create policy inq_del on public.inquiries for delete using (is_admin());
create or replace function public.inquire(p jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare em text := lower(trim(p->>'email'));
begin
  if coalesce(p->>'website_hp','') <> '' then return '{"ok":true}'; end if;
  if coalesce(trim(p->>'name'),'') = '' or em !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Please add your name and a valid email'; end if;
  if not coalesce((p->>'consent')::boolean, false) then raise exception 'Please check the box so we can write to you'; end if;
  if not rate_ok('inquire', 12, 60) then raise exception 'Too many requests. Please try again in an hour.'; end if;
  insert into inquiries(kind, ref, name, email, city, org, message, consent)
    values (p->>'kind', left(coalesce(p->>'ref',''),80), left(p->>'name',120), left(em,200), left(coalesce(p->>'city',''),120), left(coalesce(p->>'org',''),200), left(coalesce(p->>'message',''),2000), true)
  on conflict do nothing;
  return '{"ok":true}';
end $$;

create table if not exists public.sponsors (
  id uuid primary key default gen_random_uuid(), name text not null, kind text not null default 'sponsor' check (kind in ('sponsor','community')), level text default '', url text default '', logo text default '',
  supports text default '', published boolean not null default false, position int default 100, created_at timestamptz default now());
alter table public.sponsors enable row level security;
create policy sp_read on public.sponsors for select using (published or is_staff());
create policy sp_admin on public.sponsors for all using (is_admin()) with check (is_admin());
create trigger sp_audit after insert or update or delete on public.sponsors for each row execute function audit_row('sponsor','name');

/* ---------- registration for 2027 consideration ---------- */
create or replace function public.apply_founding(p jsonb) returns jsonb language plpgsql security definer set search_path = public as $$
declare c jsonb; em text := lower(trim(p->>'email')); nm text := left(trim(p->>'full_name'), 160); a applications; mine uuid;
begin
  if coalesce(p->>'website_hp','') <> '' then return '{"ok":true}'; end if;
  select value into c from site_settings where key = 'campaign';
  if now() > (c->>'closes')::timestamptz then raise exception 'Registration for the Founding 1,000 has closed'; end if;
  if coalesce(trim(p->>'full_name'),'') = '' or coalesce(trim(p->>'school'),'') = '' or coalesce(trim(p->>'accomplishments'),'') = '' then raise exception 'Please add your name, your HBCU and your accomplishments'; end if;
  if em !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'Please add a valid email'; end if;
  if not coalesce((p->>'consent')::boolean, false) then raise exception 'Please confirm your information and consent'; end if;
  if not rate_ok('apply', 6, 60) then raise exception 'Too many requests. Please try again in an hour.'; end if;
  p := p - 'website_hp' - 'email' - 'full_name'; if length(p::text) > 20000 then raise exception 'That is longer than we can accept'; end if;
  select * into a from applications where edition = (c->>'edition')::int and lower(email) = em;
  if found then
    -- only the signed-in owner of that email can change an application
    if auth.uid() is not null and lower(auth.jwt()->>'email') = em then
      update applications set data = p, updated_at = now(), user_id = auth.uid(), profile_id = my_profile() where id = a.id;
      return jsonb_build_object('ok', true, 'updated', true);
    end if;
    return jsonb_build_object('ok', true, 'duplicate', true);
  end if;
  if auth.uid() is not null and lower(auth.jwt()->>'email') = em then mine := my_profile(); end if;
  insert into applications(edition, user_id, profile_id, full_name, email, data)
    values ((c->>'edition')::int, case when mine is not null then auth.uid() end, mine, nm, em, p) returning * into a;
  insert into candidates(full_name, email, role_title, school, institution, attendance, class_year, employer, city, state, category, categories, career_level, accomplishments, links, other_schools, origin, application_id, profile_id, stage)
    values (nm, em, left(coalesce(p->>'occupation',''),200), left(p->>'school',200), (select slug from institutions where name = p->>'school'), coalesce(p->>'attendance',''), left(coalesce(p->>'class_year',''),4), left(coalesce(p->>'employer',''),200),
      left(coalesce(p->>'city',''),100), left(coalesce(p->>'state',''),40), coalesce(p->'categories'->>0,''), coalesce((select array_agg(x) from jsonb_array_elements_text(case when jsonb_typeof(p->'categories')='array' then p->'categories' else '[]' end) x),'{}'), coalesce(p->>'career_level',''),
      left(p->>'accomplishments',6000), left(concat_ws(E'\n', nullif(p->>'linkedin',''), nullif(p->>'links','')),2000), coalesce((select array_agg(x) from jsonb_array_elements_text(case when jsonb_typeof(p->'other_schools')='array' then p->'other_schools' else '[]' end) x),'{}'),
      'registration', a.id, mine, 'identified');
  return jsonb_build_object('ok', true);
end $$;

/* ---------- networking: only the person asked can accept, blocks are honoured, messages need a connection ---------- */
create or replace function public.guard_connection() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if;
  if tg_op = 'INSERT' then
    new.status := 'pending';
    if new.requester = new.addressee then raise exception 'That is you'; end if;
    if new.kind not in ('connect','mentorship','message','introduction','collaboration') then raise exception 'Unknown request'; end if;
    if exists(select 1 from blocks where (blocker = new.addressee and blocked = new.requester) or (blocker = new.requester and blocked = new.addressee))
       or not exists(select 1 from profiles where id = new.addressee and status = 'published' and (open_to_connect or new.kind = 'mentorship' and mentor)) then raise exception 'This member is not taking requests'; end if;
    return new;
  end if;
  new.requester := old.requester; new.addressee := old.addressee; new.kind := old.kind; new.message := old.message;
  if new.status is distinct from old.status and old.addressee is distinct from my_profile() and new.status <> 'withdrawn' then raise exception 'Only the person you asked can answer'; end if;
  return new;
end $$;
create trigger conn_guard before insert or update on public.connections for each row execute function guard_connection();

create or replace function public.linked(a uuid, b uuid) returns boolean language sql stable security definer set search_path = public as $$
  select (a = my_profile() or b = my_profile()) and exists(select 1 from connections where status = 'accepted' and ((requester = a and addressee = b) or (requester = b and addressee = a)))
     and not exists(select 1 from blocks where (blocker = a and blocked = b) or (blocker = b and blocked = a));
$$;
create table if not exists public.messages (id uuid primary key default gen_random_uuid(), sender uuid not null default my_profile() references public.profiles(id) on delete cascade, recipient uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 2000), created_at timestamptz not null default now());
create index if not exists msg_pair on public.messages(recipient, created_at);
alter table public.messages enable row level security;
create policy msg_read on public.messages for select using (sender = my_profile() or recipient = my_profile());
create policy msg_send on public.messages for insert with check (sender = my_profile() and linked(sender, recipient));

create table if not exists public.saved_profiles (owner uuid not null default my_profile() references public.profiles(id) on delete cascade, profile_id uuid not null references public.profiles(id) on delete cascade, created_at timestamptz default now(), primary key (owner, profile_id));
alter table public.saved_profiles enable row level security;
create policy sv_own on public.saved_profiles for all using (owner = my_profile()) with check (owner = my_profile());

create or replace function public.guard_signature() returns trigger language plpgsql security definer set search_path = public as $$
begin if auth.uid() is not null and not is_staff() then new.status := 'pending'; end if; return new; end $$;
create trigger yb_guard before insert on public.yearbook_signatures for each row execute function guard_signature();

/* ---------- businesses: a member can list one, only staff can approve or verify ---------- */
alter table public.businesses
  add column if not exists owner_name text default '', add column if not exists school text default '', add column if not exists services text default '', add column if not exists service_area text default '',
  add column if not exists state text default '', add column if not exists email text default '', add column if not exists phone text default '', add column if not exists socials jsonb default '{}', add column if not exists shop_url text default '', add column if not exists booking_url text default '',
  add column if not exists logo_url text default '', add column if not exists photos text[] default '{}', add column if not exists relation text not null default 'connected' check (relation in ('alumni_owned','connected')),
  add column if not exists ownership_verified boolean not null default false, add column if not exists sponsored boolean not null default false;
create or replace function public.guard_business() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or has_role('editor') then return new; end if;
  if tg_op = 'INSERT' then new.status := 'pending'; new.ownership_verified := false; new.sponsored := false; return new; end if;
  new.profile_id := old.profile_id; new.sponsored := old.sponsored;
  if (new.name, new.owner_name, new.school, new.relation, new.url, new.blurb) is distinct from (old.name, old.owner_name, old.school, old.relation, old.url, old.blurb) then new.status := 'pending'; else new.status := old.status; end if;
  new.ownership_verified := old.ownership_verified and (new.name, new.owner_name, new.relation) is not distinct from (old.name, old.owner_name, old.relation);
  return new;
end $$;
create trigger biz_guard before insert or update on public.businesses for each row execute function guard_business();
create policy biz_del on public.businesses for delete using (profile_id = my_profile() or has_role('editor'));

/* ---------- nominations ---------- */
alter table public.nominations add column if not exists program text not null default 'award', add column if not exists nominee_email text default '', add column if not exists nominee_city text default '', add column if not exists links text default '', add column if not exists relationship text default '';
create or replace function public.guard_nomination() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and is_staff() then return new; end if;
  new.status := 'new'; new.candidate_id := null; new.created_at := now();
  if new.program not in ('award','whos_who','both') then new.program := 'award'; end if;
  if new.program <> 'award' and now() > (select (value->>'closes')::timestamptz from site_settings where key = 'campaign') then
    if new.program = 'both' then new.program := 'award'; else raise exception 'Nominations for the Founding 1,000 have closed'; end if; end if;
  if coalesce(new.award,'') <> 'Claim request' and not rate_ok('nominate', 15, 60) then raise exception 'Too many nominations at once. Please try again in an hour.'; end if;
  new.nominee := left(new.nominee, 160); new.why := left(new.why, 6000); return new;
end $$;
create trigger nom_guard before insert on public.nominations for each row execute function guard_nomination();

/* ---------- Premium: fair rotation ---------- */
create table if not exists public.feature_impressions (profile_id uuid not null references public.profiles(id) on delete cascade, day date not null default current_date, place text not null, n int not null default 0, primary key (profile_id, day, place));
alter table public.feature_impressions enable row level security;
create policy fi_read on public.feature_impressions for select using (profile_id = my_profile() or is_staff());
create table if not exists public.feature_schedule (id uuid primary key default gen_random_uuid(), profile_id uuid not null references public.profiles(id) on delete cascade, starts date not null, ends date not null, place text not null default 'home', check (ends >= starts));
alter table public.feature_schedule enable row level security;
create policy fs_staff on public.feature_schedule for all using (has_role('membership')) with check (has_role('membership'));
-- active Premium members, the least seen this week first; ties are shuffled on every visit
create or replace function public.premium_order(place_in text default 'home') returns table(profile_id uuid, scheduled boolean)
language sql volatile security definer set search_path = public as $$
  select p.id, exists(select 1 from feature_schedule f where f.profile_id = p.id and f.place = place_in and current_date between f.starts and f.ends) sch
  from profiles p left join lateral (select coalesce(sum(n),0) n from feature_impressions i where i.profile_id = p.id and i.day > current_date - 7) i on true
  where p.status = 'published' and p.membership_status = 'active' and p.membership_expires >= current_date
  order by 2 desc, i.n, random();
$$;
create or replace function public.log_impressions(ids uuid[], place_in text) returns void language plpgsql security definer set search_path = public as $$
begin
  if array_length(ids,1) > 24 or place_in not in ('home','directory','school','city','category','business','dashboard') or not rate_ok('impr', 400, 60) then return; end if;
  insert into feature_impressions(profile_id, place, n) select id, place_in, 1 from profiles where id = any(ids) and membership_status = 'active' and membership_expires >= current_date
  on conflict (profile_id, day, place) do update set n = feature_impressions.n + 1;
end $$;

/* ---------- profile guard: what a member, an editor and an administrator may change ---------- */
create or replace function public.guard_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return new; end if; -- server side
  if pg_trigger_depth() > 1 then return new; end if; -- award and Who's Who sync, already checked at the source
  -- official recognition is never typed onto a profile, by anyone: it comes from the award and selection records
  new.is_honoree := old.is_honoree; new.honoree_year := old.honoree_year; new.whos_who := old.whos_who;
  if public.is_staff() then
    if not has_role('membership') then new.membership_status := old.membership_status; new.membership_expires := old.membership_expires; end if;
    if not has_role('editor') and old.user_id is distinct from auth.uid() then
      if has_role('membership') then
        declare ms text := new.membership_status; me date := new.membership_expires; begin new := old; new.membership_status := ms; new.membership_expires := me; end;
      else raise exception 'Your role cannot edit profiles'; end if;
    end if;
    if new.status = 'published' and old.status is distinct from 'published' then
      if not has_role('editor') then raise exception 'Only an editor can publish'; end if; new.published_at = now(); end if;
    if (new.membership_status, new.membership_expires) is distinct from (old.membership_status, old.membership_expires) then
      insert into audit_log(actor, action, target, detail) values (auth.uid(), 'Changed membership', new.full_name, jsonb_build_object('from', old.membership_status, 'to', new.membership_status, 'expires', new.membership_expires)); end if;
    return new;
  end if;
  if new.status not in ('draft','submitted') then new.status = old.status; end if;
  if new.status = 'submitted' and old.status is distinct from 'submitted' then new.submitted_at = now(); end if;
  if old.status = 'published' and (new.headline, new.about, new.full_name, new.school, new.photo_url, new.intro_url, new.credentials, new.degree, new.employer, new.accomplishments, new.community, new.memberships, new.services)
     is distinct from (old.headline, old.about, old.full_name, old.school, old.photo_url, old.intro_url, old.credentials, old.degree, old.employer, old.accomplishments, old.community, old.memberships, old.services) then
    new.status = 'submitted'; new.submitted_at = now();
  end if;
  new.verified = old.verified; new.membership_status = old.membership_status; new.membership_expires = old.membership_expires;
  new.user_id = old.user_id;
  if old.published_at is not null or new.slug is null then new.slug = old.slug; end if;
  return new;
end $$;

/* ---------- dashboard numbers ---------- */
create or replace function public.founding_stats() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not is_staff() then return null; end if;
  return (with c as (select * from candidates where stage <> 'archived' and recognition in ('whos_who','both')), s as (select * from whos_who_selections where edition = 2027)
  select jsonb_build_object(
    'eligible', (select count(*) from institutions where eligible),
    'inst_with', (select count(distinct c.institution) from c join institutions i on i.slug = c.institution and i.eligible),
    'candidates', (select count(*) from c), 'verified', (select count(*) from c where stage in ('verified','approved','invited','accepted','profile_submitted','profile_approved','published')),
    'invited', (select count(*) from c where invited_at is not null), 'selected', (select count(*) from s where status in ('selected','accepted','published')),
    'accepted', (select count(*) from s where status in ('accepted','published')), 'approved', (select count(*) from s where profile_approved_at is not null and status in ('accepted','published')),
    'published', (select count(*) from s where status = 'published'), 'at_large', (select count(*) from s where at_large and status in ('selected','accepted','published')),
    'cap', (select cap from whos_who_editions where year = 2027), 'remaining', (select cap from whos_who_editions where year = 2027) - (select count(*) from s where status in ('selected','accepted','published')),
    'registrations', (select count(*) from applications where edition = 2027),
    'by_category', (select coalesce(jsonb_object_agg(k, n), '{}') from (select coalesce(nullif(category,''),'Not set') k, count(*) n from c group by 1) x),
    'by_level', (select coalesce(jsonb_object_agg(k, n), '{}') from (select coalesce(nullif(career_level,''),'Not set') k, count(*) n from c group by 1) x),
    'by_decade', (select coalesce(jsonb_object_agg(k, n), '{}') from (select case when class_year ~ '^\d{4}$' then left(class_year,3) || '0s' else 'Not set' end k, count(*) n from c group by 1) x),
    'institutions', (select coalesce(jsonb_agg(jsonb_build_object('slug', i.slug, 'name', i.name, 'state', i.state, 'allocation', i.allocation, 'eligible', i.eligible,
        'candidates', (select count(*) from c where c.institution = i.slug), 'verified', (select count(*) from c where c.institution = i.slug and stage in ('verified','approved','invited','accepted','profile_submitted','profile_approved','published')),
        'selected', (select count(*) from s where s.institution = i.slug and not at_large and status in ('selected','accepted','published')), 'accepted', (select count(*) from s where s.institution = i.slug and status in ('accepted','published'))) order by i.name), '[]') from institutions i where i.eligible)));
end $$;
create or replace function public.desk_stats() returns json language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_staff() then return null; end if;
  return json_build_object(
    'published', (select count(*) from profiles where status='published'), 'registered', (select count(*) from profiles where user_id is not null),
    'review', (select count(*) from profiles where status in ('submitted','in_review')),
    'members', (select count(*) from profiles where membership_status in ('active','comped')),
    'premium', (select count(*) from profiles where membership_status = 'active' and membership_expires >= current_date),
    'renewals', (select count(*) from profiles where membership_status = 'active' and membership_expires between current_date and current_date + 30),
    'candidates', (select count(*) from candidates), 'nominations_new', (select count(*) from nominations where status='new'),
    'inquiries_new', (select count(*) from inquiries where status='new'), 'businesses_pending', (select count(*) from businesses where status='pending'), 'businesses', (select count(*) from businesses where status='approved'),
    'reports_open', (select count(*) from reports where status='open'), 'sponsors', (select count(*) from sponsors where published),
    'schools', (select count(distinct school) from profiles where status='published' and school <> ''), 'honorees', (select count(distinct profile_id) from award_recognitions), 'whos_who', (select count(*) from whos_who_selections where status='published'),
    'views_30d', (select count(*) from profile_views where source='profile' and created_at > now() - interval '30 days'), 'connections', (select count(*) from connections), 'messages', (select count(*) from messages),
    'tour_interest', (select count(*) from inquiries where kind in ('tour_notify','tour_rsvp')),
    'stages', (select json_object_agg(stage, n) from (select stage, count(*) n from candidates group by stage) s));
end $$;

-- tighten: researchers read profiles in review but only editors and administrators write them
drop policy if exists prof_staff_ins on public.profiles;
create policy prof_staff_ins on public.profiles for insert with check (has_role('editor','researcher') and status = 'draft' and user_id is null and not is_honoree and whos_who = '{}' and membership_status = 'none');
drop policy if exists ev_staff on public.events;
create policy ev_staff on public.events for all using (has_role('events','editor')) with check (has_role('events','editor'));

-- city-level points only, for "near me" and metro search
update public.profiles p set lat = v.lat, lng = v.lng from (values ('Atlanta','GA',33.75,-84.39),('Washington','DC',38.91,-77.04),('Dallas','TX',32.78,-96.80),('Miami','FL',25.76,-80.19),('Chicago','IL',41.88,-87.63),('Houston','TX',29.76,-95.37),
 ('Charlotte','NC',35.23,-80.84),('Duluth','GA',34.00,-84.14),('Nashville','TN',36.16,-86.78),('District Heights','MD',38.86,-76.89),('Concord','NC',35.41,-80.58),('Montgomery','AL',32.37,-86.30),('Bolton','MS',32.35,-90.46)) v(c,s,lat,lng)
 where p.city = v.c and p.state = v.s and p.lat is null;
commit;
