// node supabase/make_seed.js > supabase/seed.sql  : seeds the real (non-sample) people as published profiles
const vm = require('vm'), fs = require('fs'); const ctx = { window: {} }; ctx.window.window = ctx.window; vm.createContext(ctx); vm.runInContext('var window = this.window; var HA;' + fs.readFileSync(__dirname + '/../assets/js/data.js', 'utf8').replace('window.HA = window.HA || {};', 'HA = window.HA = {};'), ctx); const HA = ctx.window.HA;
const q = v => v == null || v === '' ? "''" : "'" + String(v).replace(/'/g, "''") + "'";
let out = ['-- seed: founder, team and award honorees (published)'];
for (const p of HA.people.filter(p => p.real)) {
  const photo = p.photo ? 'https://rod-hue.github.io/hbcuachievers/' + p.photo : '';
  out.push(`insert into public.profiles (slug, full_name, headline, about, school, affiliation, class_year, organization, category, career_level, city, state, business, website, photo_url, mentor, status, verified, is_honoree, honoree_year, membership_status, published_at)
values (${q(p.slug)}, ${q(p.name)}, ${q(p.headline)}, ${q(p.about || '')}, ${q(p.school)}, ${q(p.affiliation || (p.honoree ? 'Honoree' : ''))}, ${q(p.cls || '')}, ${q(p.greek || '')}, ${q(p.cat)}, ${q(p.level)}, ${q(p.city)}, ${q(p.st)}, ${q(p.business || '')}, ${q(p.businessUrl || '')}, ${q(photo)}, ${p.mentor ? 'true' : 'false'}, 'published', true, ${p.honoree ? 'true' : 'false'}, ${p.honoree || 'null'}, 'comped', now())
on conflict (slug) do nothing;`);
  (p.legacy || []).forEach((l, i) => out.push(`insert into public.legacy_entries (profile_id, kind, title, detail, position) select id, ${q(l[0])}, ${q(l[1])}, ${q(l[2])}, ${i} from public.profiles where slug = ${q(p.slug)} and not exists (select 1 from public.legacy_entries e join public.profiles x on x.id = e.profile_id where x.slug = ${q(p.slug)} and e.title = ${q(l[1])});`));
  (p.honors || []).forEach(h => out.push(`insert into public.honors (profile_id, title) select id, ${q(h)} from public.profiles where slug = ${q(p.slug)} and not exists (select 1 from public.honors e join public.profiles x on x.id = e.profile_id where x.slug = ${q(p.slug)} and e.title = ${q(h)});`));
}
out.push(`update public.profiles set email = 'chris@voteinfluencers.com' where slug = 'christopher-smith' and email is null;`);
out.push(`insert into public.events (title, city, kind, details, published) select '4th Annual HBCU Achiever Awards', 'Washington, DC', 'Flagship ceremony', 'Date to be announced', true where not exists (select 1 from public.events);`);
console.log(out.join('\n'));
