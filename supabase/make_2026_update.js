// node supabase/make_2026_update.js > supabase/update_2026.sql
// Brings the 2026 honoree class in line with the official program booklet: adds missing honorees,
// refreshes headline/about/school/photo, and replaces their Legacy Line + honors. Unclaimed profiles only.
const vm = require('vm'), fs = require('fs'); const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx); vm.runInContext('var window = this.window; var HA;' + fs.readFileSync(__dirname + '/../assets/js/data.js', 'utf8').replace('window.HA = window.HA || {};', 'HA = window.HA = {};'), ctx); const HA = ctx.window.HA;
const q = v => v == null || v === '' ? "''" : "'" + String(v).replace(/'/g, "''") + "'";
const out = ['-- 2026 honoree class, from the official program booklet', 'begin;'];
for (const p of HA.people.filter(p => p.real && p.honoree === 2026)) {
  const photo = p.photo ? 'https://rod-hue.github.io/hbcuachievers/' + p.photo : '';
  out.push(`insert into public.profiles (slug, full_name, headline, about, school, affiliation, organization, category, career_level, city, state, photo_url, status, verified, is_honoree, honoree_year, membership_status, published_at)
values (${q(p.slug)}, ${q(p.name)}, ${q(p.headline)}, ${q(p.about || '')}, ${q(p.school)}, ${q(p.affiliation || 'Honoree')}, ${q(p.greek || '')}, ${q(p.cat)}, ${q(p.level)}, ${q(p.city)}, ${q(p.st)}, ${q(photo)}, 'published', true, true, 2026, 'comped', now())
on conflict (slug) do update set full_name = excluded.full_name, headline = excluded.headline, about = excluded.about, school = excluded.school, affiliation = excluded.affiliation, organization = excluded.organization, category = excluded.category, career_level = excluded.career_level, city = excluded.city, state = excluded.state, photo_url = excluded.photo_url
where public.profiles.user_id is null;`);
  out.push(`delete from public.legacy_entries where profile_id in (select id from public.profiles where slug = ${q(p.slug)} and user_id is null);`);
  (p.legacy || []).forEach((l, i) => out.push(`insert into public.legacy_entries (profile_id, kind, title, detail, position) select id, ${q(l[0])}, ${q(l[1])}, ${q(l[2])}, ${i} from public.profiles where slug = ${q(p.slug)} and user_id is null;`));
  out.push(`delete from public.honors where profile_id in (select id from public.profiles where slug = ${q(p.slug)} and user_id is null);`);
  (p.honors || []).forEach(h => out.push(`insert into public.honors (profile_id, title) select id, ${q(h)} from public.profiles where slug = ${q(p.slug)} and user_id is null;`));
}
out.push('commit;');
console.log(out.join('\n'));
