/* HBCU Achievers · the Founding 1,000, digital yearbook, national tour, Premium, recognition badges.
   Dates, messages, prices, schools, cities and categories all come from the database (Talent Desk), not from this file. */
(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const U = () => HA.ui, esc = s => U().esc(s), sb = () => HA.sb;
const store = { get(k, d = null) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
const slugify = s => String(s || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ARROW = () => U().I.arrow;

/* sample people were only ever placeholders for the design: real members only from here on */
HA.people = HA.people.filter(p => !p.sample); HA.businesses = HA.businesses.filter(b => !b.sample); HA.feed = [];

HA.categories = ["Education & Academia", "Medicine & Healthcare", "Law & Legal Services", "Military & Veterans Affairs", "Government & Public Policy", "Politics & Elected Public Service", "Business & Entrepreneurship", "Technology, Engineering & Innovation", "Banking, Finance & Accounting", "Arts, Media & Entertainment", "Sports & Athletics", "Nonprofit & Community Leadership", "Science & Research", "Real Estate, Construction & Skilled Trades", "Faith & Ministry", "Transportation & Logistics", "Hospitality, Tourism & Culinary Arts", "Agriculture & Environmental Sciences", "Human Resources & Organizational Leadership", "Public Safety & Emergency Services"];
const CAT_OLD = { "Politics & Public Service": "Politics & Elected Public Service", "Nonprofit & Advocacy": "Nonprofit & Community Leadership", "Media & Entertainment": "Arts, Media & Entertainment", "Technology & Engineering": "Technology, Engineering & Innovation" };
HA.catName = c => CAT_OLD[c] || c || "";
HA.people.forEach(p => { p.cat = HA.catName(p.cat); }); HA.businesses.forEach(b => { b.cat = HA.catName(b.cat); });

HA.awards = [
  ["Lifetime Achievement Award", "A career of sustained professional accomplishment and service."],
  ["Distinguished HBCU Achiever Award", "Exceptional accomplishment at the height of a profession."],
  ["Emerging Leader Award", "Early-career professionals already shaping their field."],
  ["Excellence in Education Award", "Teachers, scholars and administrators who open doors for others."],
  ["Excellence in Healthcare Award", "Medical and healthcare professionals improving lives."],
  ["Excellence in Law Award", "Attorneys, judges and advocates advancing justice."],
  ["Military Service & Leadership Award", "Service members and veterans who lead with honor."],
  ["Public Service Excellence Award", "Contributions to government and civic life."],
  ["Entrepreneurial Excellence Award", "Founders who build businesses and create jobs."],
  ["Innovation & Technology Award", "New ideas, research and technology put to good use."],
  ["Community Impact Award", "Work that changes neighborhoods for the better."],
  ["HBCU Legacy Award", "Lasting contributions to the HBCU community itself."],
  ["Unsung Hero Award", "Meaningful work done without wide recognition."],
  ["Mentorship & Service Award", "People who bring others along with them."]
];

const DEF = { campaign: { edition: 2027, cap: 1000, target: 10, at_large: 10, closes: "2027-04-30T23:59:59-04:00", popup: true, remind_days: 7, countdown: true, heading: "The Founding 1,000: Your Story Belongs in Our Legacy", message: "Sign up before May 1, 2027, to be considered for selection in the 2027 Who's Who of HBCU Achievers.", closed_heading: "Registration for the Founding 1,000 has closed", closed_message: "Thank you to everyone who registered or nominated someone. The selection committee is now reviewing candidates for the 2027 Who's Who of HBCU Achievers." }, premium: { price: 199, checkout_url: "", rotate_seconds: 8, per_view: 4 } };
const D = HA.data = { settings: DEF, tour: [], entries: [], features: [], sponsors: [], awards: {}, premium: [], edition: { year: 2027, status: "registration" }, applied: false };
const camp = () => D.settings.campaign, closes = () => new Date(camp().closes), isOpen = () => Date.now() <= +closes() && D.edition.status === "registration";
const closeDay = () => closes().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" });

/* ---------- load everything public, each on its own so one failure never blanks the page ---------- */
async function load() {
  if (!HA.sb) return;
  const q = (p, fn) => p.then(({ data, error }) => { if (error) throw error; fn(data || []); }).catch(e => console.warn("load", e.message || e));
  await Promise.all([
    q(sb().from("site_settings").select("key,value"), d => d.forEach(r => D.settings = { ...D.settings, [r.key]: { ...(DEF[r.key] || {}), ...r.value } })),
    q(sb().from("institutions").select("slug,name,city,state,founded,control,level,website,aliases,former_names,history,accreditor,accreditation,operating,federal_hbcu,eligible,historical").eq("listed", true).order("name"), d => {
      if (!d.length) return; HA.schools.splice(0, HA.schools.length, ...d.map(s => ({ ...s, st: s.state }))); HA._sk = null; }),
    q(sb().from("professions").select("name").eq("active", true).order("position"), d => d.length && (HA.categories = d.map(x => x.name))),
    q(sb().from("tour_stops").select("*").eq("published", true).order("position"), d => D.tour = d),
    q(sb().from("sponsors").select("*").eq("published", true).order("position"), d => D.sponsors = d),
    q(sb().from("award_recognitions").select("profile_id,year,award,category,description").order("year", { ascending: false }), d => { D.awards = {}; d.forEach(a => (D.awards[a.profile_id] = D.awards[a.profile_id] || []).push(a)); }),
    q(sb().from("whos_who_editions").select("*").eq("year", 2027), d => d[0] && (D.edition = d[0])),
    q(sb().rpc("yearbook_entries", { ed: 2027 }), d => D.entries = d),
    q(sb().from("yearbook_features").select("*").eq("edition", 2027).eq("published", true).order("position"), d => D.features = d),
    q(sb().rpc("premium_order", { place_in: "home" }), d => D.premium = d.map(x => x.profile_id)),
    q(sb().from("events").select("*").eq("published", true).order("starts_at"), d => D.events = d),
    q(sb().from("businesses").select("*").eq("status", "approved").order("name"), d => D.biz = d)
  ]);
}
const byId = id => HA.people.find(p => p.id === id);

/* ======================================================================
   Recognition: three separate marks. Awards and Who's Who are earned; Premium is a paid membership.
   ====================================================================== */
const EMB = {
  award: s => `<svg class="emb" width="${s}" height="${s}" viewBox="0 0 48 48" role="img" aria-label="HBCU Achiever Award"><path d="M16 4h16l-4 12h-8z" fill="#8e1c35"/><path d="M20 4h8l-2 12h-4z" fill="#e9cf95"/><circle cx="24" cy="30" r="14" fill="url(#gGold)"/><circle cx="24" cy="30" r="10.6" fill="none" stroke="#6b1226" stroke-opacity=".6"/><path d="M24 22.4l2.3 4.8 5.2.7-3.8 3.6 1 5.2-4.7-2.5-4.7 2.5 1-5.2-3.8-3.6 5.2-.7z" fill="#6b1226"/></svg>`,
  who: s => `<svg class="emb" width="${s}" height="${s}" viewBox="0 0 48 48" role="img" aria-label="Who's Who of HBCU Achievers, Founding 1,000"><circle cx="24" cy="24" r="22" fill="#0a0809" stroke="url(#gGold)" stroke-width="2"/><circle cx="24" cy="24" r="17.5" fill="none" stroke="#e9cf95" stroke-opacity=".5" stroke-dasharray="1 2"/><path d="M12.5 19c4-1.6 8-1.2 11.5 1 3.5-2.2 7.5-2.6 11.5-1v12.500c-4-1.5-8-1.2-11.5 1-3.5-2.2-7.5-2.5-11.5-1z" fill="none" stroke="url(#gGold)" stroke-width="1.7" stroke-linejoin="round"/><path d="M24 20v12.5" stroke="url(#gGold)" stroke-width="1.4"/><path d="M24 8.500l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="url(#gGold)"/></svg>`,
  premium: s => `<svg class="emb" width="${s}" height="${s}" viewBox="0 0 48 48" role="img" aria-label="Premium member"><rect x="7" y="7" width="34" height="34" rx="11" fill="#17212e" stroke="#9fb6cf"/><path d="M15 21l5-6h8l5 6-9 12z" fill="none" stroke="#cfe0f2" stroke-width="1.8" stroke-linejoin="round"/><path d="M15 21h18M20 15l4 6 4-6M24 21v12" fill="none" stroke="#cfe0f2" stroke-width="1.2" stroke-opacity=".7"/></svg>`
};
const awardsOf = p => (p.id && D.awards[p.id]) || (p.honoree ? [{ year: p.honoree, award: "HBCU Achiever Award" }] : []);
const chips = p => [
  ...awardsOf(p).slice(0, 1).map(a => `<span class="bdg bdg-a" title="${esc(a.award)}, ${a.year}">${EMB.award(16)}${a.year} Award Recipient</span>`),
  ...(p.whosWho || []).map(y => `<span class="bdg bdg-w" title="Who's Who of HBCU Achievers, Class of ${y}">${EMB.who(16)}${+y === 2027 ? "Founding 1,000" : "Who's Who " + y}</span>`),
  ...(p.premium ? [`<span class="bdg bdg-p" title="Paid membership">${EMB.premium(16)}Premium</span>`] : [])].join("");
function recognition(p) {
  const aw = awardsOf(p), ww = p.whosWho || []; if (!aw.length && !ww.length && !p.premium) return "";
  const e = D.entries.find(x => x.profile_id === p.id);
  return `<div class="recog">${aw.map(a => `<a class="rc rc-a" href="#/awards">${EMB.award(54)}<span><small>Official recognition</small><b>${esc(a.award)}</b><em>${esc([a.category, a.year].filter(Boolean).join(" · "))}</em>${a.description ? `<i>${esc(a.description)}</i>` : ""}</span></a>`).join("")}
  ${ww.map(y => `<a class="rc rc-w" href="#/yearbook">${EMB.who(54)}<span><small>Who's Who of HBCU Achievers</small><b>${+y === 2027 ? "Founding 1,000" : "Annual Edition"}, Class of ${y}</b><em>${esc([p.school, (e && e.category) || p.cat].filter(Boolean).join(" · "))}</em></span></a>`).join("")}
  ${p.premium ? `<a class="rc rc-p" href="#/premium">${EMB.premium(54)}<span><small>Membership</small><b>HBCU Achievers Premium Member</b><em>A paid membership, not an award</em></span></a>` : ""}</div>`;
}

/* ---------- Premium rotation: the server orders members by who has been seen least this week ---------- */
const seen = new Set();
function impressions(ids, place) { const fresh = ids.filter(i => !seen.has(place + i)); if (!fresh.length || !HA.sb) return; fresh.forEach(i => seen.add(place + i)); sb().rpc("log_impressions", { ids: fresh, place_in: place }).then(() => {}, () => {}); }
const premiumRank = p => { const i = D.premium.indexOf(p.id); return p.premium ? (i < 0 ? 9999 : i) : 1e6; };
const premiumPool = (fn = () => true) => HA.people.filter(p => p.premium && fn(p)).sort((a, b) => premiumRank(a) - premiumRank(b));
function premiumRail(place, fn, title = "Premium members") {
  const pool = premiumPool(fn); if (!pool.length) return "";
  return `<div class="prem-rail" data-prem="${place}" data-ids="${pool.map(p => p.id).join(",")}"><div class="row-between"><span class="mono">${esc(title)}</span><a class="paid" href="#/premium" title="These members pay for extra visibility. It is not an award.">Paid placement</a></div><div class="grid-cards" data-slot></div></div>`;
}
function bindRails() {
  $$("[data-prem]").forEach(r => {
    const pool = r.dataset.ids.split(",").map(byId).filter(Boolean), n = Math.max(1, +D.settings.premium.per_view || 4), slot = $("[data-slot]", r); let at = 0;
    const show = () => { const set = Array.from({ length: Math.min(n, pool.length) }, (_, i) => pool[(at + i) % pool.length]); slot.innerHTML = set.map(U().yCard).join(""); if (r.getBoundingClientRect().top < innerHeight * 1.2) impressions(set.map(p => p.id), r.dataset.prem); };
    show(); const io = new IntersectionObserver(e => e[0].isIntersecting && impressions($$(".ycard", slot).map((_, i) => pool[(at + i) % pool.length].id), r.dataset.prem)); io.observe(r); U().cleanup().push(() => io.disconnect());
    if (pool.length > n) { const t = setInterval(() => { if (document.hidden || r.matches(":hover,:focus-within")) return; at = (at + n) % pool.length; show(); }, Math.max(4, +D.settings.premium.rotate_seconds || 8) * 1000); U().cleanup().push(() => clearInterval(t)); }
  });
}

/* ======================================================================
   The cover (used in the pop-up, on the campaign page and as page one of the yearbook)
   ====================================================================== */
const sealBig = `<svg viewBox="0 0 200 200" class="fseal" role="img" aria-label="HBCU Achievers. The Founding 1,000. Inaugural Class of 2027."><defs><path id="fsT" d="M100 100m-74 0a74 74 0 1 1 148 0"/><path id="fsB" d="M100 100m-84 0a84 84 0 0 0 168 0"/></defs><circle cx="100" cy="100" r="98" fill="#0a0809" stroke="url(#gGold)" stroke-width="3"/><circle cx="100" cy="100" r="91" fill="none" stroke="#e9cf95" stroke-opacity=".5" stroke-width="1" stroke-dasharray="1.5 3"/><circle cx="100" cy="100" r="62" fill="#6b1226" stroke="url(#gGold)" stroke-width="2"/><text fill="#e9cf95" font-family="IBM Plex Mono,monospace" font-size="13.5" letter-spacing="3.4"><textPath href="#fsT" startOffset="50%" text-anchor="middle">HBCU ACHIEVERS</textPath></text><text fill="#e9cf95" font-family="IBM Plex Mono,monospace" font-size="10.5" letter-spacing="1.7"><textPath href="#fsB" startOffset="50%" text-anchor="middle">INAUGURAL CLASS OF 2027</textPath></text><text x="100" y="84" text-anchor="middle" fill="#f4ecdd" font-family="IBM Plex Mono,monospace" font-size="10" letter-spacing="2.5">THE FOUNDING</text><text x="100" y="121" text-anchor="middle" fill="url(#gGold)" font-family="Fraunces,Georgia,serif" font-size="40" letter-spacing="-1.5">1,000</text></svg>`;
function cover(o = {}) {
  const faces = D.entries.filter(e => e.snapshot && e.snapshot.photo).slice(0, 12);
  return `<div class="mcover ${o.cls || ""}"><div class="mc-in">
    <div class="mc-top"><span>Inaugural Edition</span><span>2027</span></div>
    <div class="mc-mast">Who's Who</div><div class="mc-of">of HBCU Achievers</div>
    ${faces.length ? `<div class="mc-faces">${faces.map(e => `<img src="${esc(e.snapshot.photo)}" alt="${esc(e.snapshot.name)}" style="${posCss(e.snapshot.pos)}">`).join("")}</div>` : `<div class="mc-seal">${sealBig}</div>`}
    <div class="mc-title"><small>The Founding</small><b>1,000</b></div>
    <p>One Thousand Faces. One Thousand Stories. An Extraordinary Legacy.</p>
    <div class="mc-foot">${faces.length ? "Leadership · Achievement · Service · Legacy" : isOpen() ? `Registration closes ${closeDay()}` : "Selections under review"}</div>
  </div></div>`;
}
const posCss = p => p ? `object-position:${+p.x || 50}% ${+p.y || 20}%;transform:scale(${Math.min(2.5, Math.max(1, +p.z || 1))});transform-origin:${+p.x || 50}% ${+p.y || 20}%` : "object-position:50% 20%";

const countdown = () => isOpen() && camp().countdown !== false ? `<div class="cd" data-cd role="timer" aria-label="Time left to register">${["days", "hours", "minutes"].map(u => `<span><b data-u="${u}">0</b><small>${u}</small></span>`).join("")}</div>` : "";
function bindCountdown(root = document) {
  const els = $$("[data-cd]", root); if (!els.length) return;
  const tick = () => { let m = Math.max(0, (+closes() - Date.now()) / 6e4 | 0); const v = { days: m / 1440 | 0, hours: (m % 1440) / 60 | 0, minutes: m % 60 }; els.forEach(e => Object.entries(v).forEach(([k, n]) => $(`[data-u="${k}"]`, e).textContent = n)); if (!isOpen()) { clearInterval(t); U().route(); } };
  const t = setInterval(tick, 20000); tick(); U().cleanup().push(() => clearInterval(t));
}

/* ======================================================================
   Pop-up
   ====================================================================== */
const POP = "ha-founding-pop", APPLIED = "ha-founding-applied";
const markApplied = () => { store.set(APPLIED, 1); D.applied = true; };
async function checkApplied() {
  if (store.get(APPLIED)) { D.applied = true; return; }
  const S = HA.session; if (S && S.user && HA.sb) { const { data } = await sb().from("applications").select("id").eq("edition", camp().edition).or(`user_id.eq.${S.user.id},email.eq.${S.user.email.toLowerCase()}`).limit(1); if (data && data.length) markApplied(); }
}
const QUIET = /^(founding|yearbook|join|login|me|desk|nominate|premium)$/;
function shouldPop(now = Date.now()) {
  if (camp().popup === false || D.applied) return false;
  try { if (sessionStorage.getItem(POP)) return false; } catch (e) { return false; }
  const s = store.get(POP); if (!s) return true;
  if (!isOpen()) return s.phase !== "closed";
  const d = +camp().remind_days || 0; return d > 0 && now - s.at >= d * 864e5;
}
function pop() {
  if ($("#fpop")) return;
  const open = isOpen(); try { sessionStorage.setItem(POP, 1); } catch (e) { } store.set(POP, { at: Date.now(), phase: open ? "open" : "closed" });
  const d = document.createElement("div"); d.id = "fpop"; d.className = "fpop"; const last = document.activeElement;
  d.innerHTML = `<div class="fpop-bg" data-x></div><div class="fpop-box" role="dialog" aria-modal="true" aria-labelledby="fpopH"><button class="fpop-x" data-x aria-label="Close">×</button>
    <div class="fpop-art">${cover({ cls: "mini" })}</div>
    <div class="fpop-tx"><span class="kicker">${open ? "Inaugural Class of 2027" : "Who's Who 2027"}</span><h2 class="h2" id="fpopH">${esc(open ? camp().heading : camp().closed_heading)}</h2>
    <p class="fpop-msg">${esc(open ? camp().message : camp().closed_message)}</p>
    ${open ? `<p>Every generation of HBCU alumni carries forward a legacy of scholarship, leadership, service and achievement. Now, we are bringing those stories together.</p>
    <details><summary>Read more</summary><p>HBCU Achievers is preparing to recognize its inaugural class of 1,000 outstanding individuals representing Historically Black Colleges and Universities across the nation.</p><p>From emerging professionals to distinguished leaders, entrepreneurs, educators, military veterans, healthcare professionals and community advocates, we are celebrating the people whose accomplishments reflect the enduring influence of the HBCU experience.</p><p>Become part of this historic initiative. Share your story, represent your institution and connect with a community committed to celebrating and advancing HBCU excellence.</p></details>
    ${countdown()}<div class="fpop-act"><a class="btn btn-gold" href="#/founding/register">Register for 2027 Consideration</a><a class="btn btn-ghost" href="#/nominate?for=whos-who">Nominate an HBCU Achiever</a></div>
    <a class="linkish" href="#/founding">Learn About the Founding 1,000</a>
    <p class="note">Registration closes ${closeDay()}. Registration does not guarantee selection, and Premium membership is not required for consideration.</p>` : `<div class="fpop-act"><a class="btn btn-gold" href="#/founding">Learn About the Founding 1,000</a><a class="btn btn-ghost" href="#/join">Join the Network</a></div>`}</div></div>`;
  document.body.appendChild(d); requestAnimationFrame(() => d.classList.add("open")); bindCountdown(d); $(".fpop-x", d).focus();
  const close = () => { d.classList.remove("open"); removeEventListener("keydown", key); setTimeout(() => d.remove(), 300); last && last.focus && last.focus({ preventScroll: true }); };
  const key = e => { if (e.key === "Escape") close(); if (e.key === "Tab") { const f = $$("button,a[href],summary", d).filter(x => x.offsetParent), i = f.indexOf(document.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } } };
  addEventListener("keydown", key); d.addEventListener("click", e => { if (e.target.closest("[data-x]") || e.target.closest("a")) close(); });
}
let popT;
function afterRoute(r) {
  bindRails(); bindCountdown(); clearTimeout(popT);
  if (!QUIET.test(r)) popT = setTimeout(async () => { await checkApplied().catch(() => {}); if (shouldPop() && !$(".sheet,.cmdk.open,.drawer.open")) pop(); }, 1400);
}

/* ======================================================================
   Founding 1,000 pages
   ====================================================================== */
const SUB = [["", "The Founding 1,000"], ["register", "2027 Registration"], ["criteria", "Selection Criteria"], ["honorees", "Official Honorees"], ["faq", "Questions"]];
const subnav = on => `<nav class="fsub" aria-label="Founding 1,000"><div class="wrap">${SUB.map(([k, t]) => `<a href="#/founding${k ? "/" + k : ""}" class="${k === on ? "on" : ""}">${t}</a>`).join("")}<a href="#/nominate?for=whos-who">Nominate an Achiever</a><a href="#/yearbook">The Yearbook</a></div></nav>`;
const regBtn = (c = "btn-gold") => isOpen() ? (D.applied ? `<span class="pill pill-ok">Your registration is in</span>` : `<a class="btn ${c}" href="#/founding/register">Register for 2027 Consideration ${ARROW()}</a>`) : `<span class="pill pill-mute">Registration closed ${closeDay()}</span>`;
const eligible = () => HA.schools.filter(s => s.eligible);

function vFounding(parts, params) {
  const sub = parts[1] || "";
  if (sub === "register") return vRegister(); if (sub === "criteria") return vCriteria(); if (sub === "honorees") return vHonorees(params); if (sub === "faq") return vFaq();
  const n = eligible().length;
  return [subnav("") + `
<section class="fhero"><div class="wrap fhero-g"><div class="fhero-c">${cover()}</div><div>
  <span class="kicker">Who's Who of HBCU Achievers, Class of 2027</span>
  <h1 class="h1">One Thousand Stories. <span class="it gold-text">One Extraordinary Legacy.</span></h1>
  <p class="lede">Across generations, Historically Black Colleges and Universities have cultivated individuals whose achievements have transformed professions, strengthened communities and expanded possibilities for those who follow.</p>
  ${countdown()}
  <div class="hero-ctas">${regBtn()}<a class="btn btn-ghost" href="#/nominate?for=whos-who">Nominate an HBCU Achiever</a></div>
  <p class="note">${isOpen() ? `Registration closes ${closeDay()} at 11:59 p.m. Eastern. ` : ""}Registration does not guarantee selection. Selection is merit-based and paid membership is not required.</p>
</div></div></section>
<section class="sec light"><div class="wrap essay"><div><span class="kicker">The inaugural class</span><h2 class="h2">A living historical <span class="it">record.</span></h2></div><div class="prose">
  <p>Their stories can be found in classrooms, hospitals, courtrooms, military installations, laboratories, businesses, government institutions and communities throughout the nation.</p>
  <p>The inaugural Who's Who of HBCU Achievers will recognize 1,000 extraordinary individuals whose accomplishments reflect the depth, diversity and enduring influence of the HBCU experience.</p>
  <p>The Founding 1,000 represents more than a collection of professional biographies. It is the beginning of a living historical record honoring individuals whose work, leadership and commitment continue to carry the HBCU legacy forward.</p>
  <p>Some of these individuals are nationally recognized. Others have quietly distinguished themselves through years of dedication, professional excellence and community service. Each has a story worth telling.</p>
</div></div></section>
<section class="sec"><div class="wrap"><div class="sec-head"><div><span class="kicker">How the class comes together</span><h2 class="h2">Every campus gets <span class="it">a chapter.</span></h2></div><p class="lede">We look for people from every eligible HBCU, whatever its size, fame or location. Smaller schools get the same consideration as the best known.</p></div>
  <div class="stats"><div><b class="gold-text">1,000</b><span>people, and never more, in the inaugural class</span></div><div><b>${n || ""}</b><span>eligible HBCUs on the current roster</span></div><div><b>${camp().target}</b><span>honorees, about, from each institution</span></div><div><b>$0</b><span>to register, be nominated or be selected</span></div></div>
  <div class="explore" style="margin-top:44px"><a class="etile dark" href="#/founding/criteria"><div><div class="h3">Selection Criteria</div><p>What the committee reads for, and the rules that keep it fair.</p></div></a><a class="etile dark" href="#/yearbook"><div><div class="h3">The Digital Yearbook</div><p>Step inside the inaugural edition, from the cover to the chapters.</p></div></a><a class="etile dark" href="#/founding/faq"><div><div class="h3">Questions</div><p>Dates, eligibility, membership and what happens after you register.</p></div></a></div>
</div></section>`, () => { document.title = "The Founding 1,000 · HBCU Achievers"; }];
}
function vCriteria() {
  const crit = ["Professional accomplishments", "Leadership and innovation", "Career progression", "Community involvement", "Contributions to their profession", "Mentorship and service", "Entrepreneurship", "Military and public service", "Academic achievement", "Contributions to the HBCU community", "Excellence relative to career stage"];
  const rules = [["Every selection is reviewed by people", "Research tools can help staff find candidates. They never choose an honoree."], ["Recognition is never for sale", "Premium membership, advertising and sponsorship have no bearing on who is selected."], ["A documented HBCU connection", "Graduates and people who attended without finishing are both eligible."], ["One person, one place", "If you attended more than one HBCU, your profile can show them all. You count toward one primary institution."], ["You approve what publishes", "Nothing about your recognition goes public until you accept it and approve your profile."], ["No more than 1,000", `The aim is about ${camp().target} people from each eligible institution, with a small number of at-large places. The committee can adjust an institution's share when there are not enough qualified or participating candidates.`]];
  return [subnav("criteria") + `<section class="phead"><div class="wrap"><span class="kicker">Selection Criteria</span><h1 class="h1">Excellence in every profession, <span class="it gold-text">at every stage.</span></h1><p class="lede">We are not only looking for executives, celebrities and elected officials. We are looking for people who do meaningful work well, including those whose work rarely makes the news.</p></div></section>
<section class="sec" style="padding-top:20px"><div class="wrap"><div class="crit">${crit.map((c, i) => `<div><i>${String(i + 1).padStart(2, "0")}</i><b>${c}</b></div>`).join("")}</div></div></section>
<section class="sec light"><div class="wrap"><div class="sec-head"><div><span class="kicker">The rules</span><h2 class="h2">What keeps it <span class="it">fair.</span></h2></div></div><div class="rules">${rules.map(r => `<div><b>${r[0]}</b><p>${r[1]}</p></div>`).join("")}</div><div class="hero-ctas">${regBtn("btn-dark")}<a class="btn btn-ghost" href="#/nominate?for=whos-who">Nominate someone</a></div></div></section>`];
}
function vFaq() {
  const qs = [["Who can be considered?", "Anyone with a documented connection to an HBCU as a graduate or attendee, in any profession and at any career stage. You can register yourself or be nominated."],
    ["Does registering mean I have been selected?", "No. Registration asks the committee to consider you. Everyone selected will be contacted directly."],
    ["Do I have to pay?", "No. Registering, being nominated and being selected are free. Premium membership is a separate, optional service and has no effect on selection."],
    ["When does registration close?", `${closeDay()} at 11:59 p.m. Eastern Time.`],
    ["I attended more than one HBCU.", "Your profile can list every one. You will choose one primary institution, which is the one you count toward in the class of 1,000."],
    ["My school has closed or changed status.", "Your history stands. Choose your school from the list, including historical institutions, or type its name if you do not see it."],
    ["What happens after registration?", "The committee verifies affiliations and accomplishments, then reviews candidates. If you are selected you will be asked to accept, choose a portrait and approve your entry before anything is published."],
    ["Will my contact information be public?", "No. Your email and phone number are never published unless you choose to share them on your profile."],
    ["What if I join as a member? Am I in the Who's Who?", "Membership puts you in the national directory. The Who's Who is an official recognition decided by the selection committee."]];
  return [subnav("faq") + `<section class="phead"><div class="wrap"><span class="kicker">The Founding 1,000</span><h1 class="h1">Questions, <span class="it gold-text">answered.</span></h1></div></section><section style="padding-bottom:120px"><div class="wrap faq">${qs.map(q => `<details class="panel"><summary>${q[0]}</summary><p>${q[1]}</p></details>`).join("")}<div class="hero-ctas">${regBtn()}</div></div></section>`];
}

/* ---------- registration ---------- */
const ATT = ["Graduated", "Attended, did not complete a degree", "Current student"];
const opts = (l, v) => l.map(o => `<option${o === v ? " selected" : ""}>${esc(o)}</option>`).join("");
function schoolOptions(v = "") {
  const g = (t, l) => l.length ? `<optgroup label="${t}">${opts(l.map(s => s.name), v)}</optgroup>` : "";
  return `<option value="">Choose your HBCU</option>` + g("HBCUs", HA.schools.filter(s => !s.historical)) + g("Historical institutions", HA.schools.filter(s => s.historical)) + `<option value="__other"${v && !HA.schools.some(s => s.name === v) ? " selected" : ""}>My school is not listed</option>`;
}
const DRAFT = "ha-founding-draft";
function vRegister() {
  if (!isOpen()) return [subnav("register") + `<section class="phead"><div class="wrap"><span class="kicker">2027 Registration</span><h1 class="h1">${esc(camp().closed_heading)}</h1><p class="lede">${esc(camp().closed_message)}</p><div class="hero-ctas"><a class="btn btn-gold" href="#/join">Join the Network ${ARROW()}</a><a class="btn btn-ghost" href="#/founding">About the Founding 1,000</a></div></div></section>`];
  const S = HA.session || {}, m = S.me || {}, d = { full_name: m.full_name, email: S.user && S.user.email, school: m.school, class_year: m.class_year, occupation: m.headline, city: m.city, state: m.state, career_level: m.career_level, linkedin: m.linkedin, accomplishments: m.accomplishments, ...(store.get(DRAFT) || {}) };
  const v = k => esc(d[k] || "");
  return [subnav("register") + `
<section class="phead"><div class="wrap"><span class="kicker">2027 Registration</span><h1 class="h1">Your HBCU Journey. Your Professional Story. <span class="it gold-text">Your Legacy.</span></h1><p class="lede">Tell the selection committee who you are and what you have done. It takes about ten minutes, it is free, and your answers save on this device as you go.</p></div></section>
<section style="padding-bottom:120px"><div class="wrap formwrap"><form id="fReg" class="panel fform" novalidate>
  <h3 class="h3">About you</h3><div class="fgrid2">
    <label class="fl full">Full name<input class="field" name="full_name" required autocomplete="name" value="${v("full_name")}"></label>
    <label class="fl">Email<input class="field" type="email" name="email" required autocomplete="email" value="${v("email")}"${S.user ? " readonly" : ""}></label>
    <label class="fl">Phone (optional)<input class="field" type="tel" name="phone" autocomplete="tel" value="${v("phone")}"></label>
    <label class="fl">City<input class="field" name="city" required value="${v("city")}"></label><label class="fl">State<input class="field" name="state" required maxlength="20" value="${v("state")}"></label></div>
  <h3 class="h3">Your HBCU</h3><div class="fgrid2">
    <label class="fl full">Primary HBCU<small class="note">The one you would like to represent</small><select class="field" name="school" required>${schoolOptions(d.school)}</select></label>
    <label class="fl full" data-other hidden>School name<input class="field" name="school_other" value="${v("school_other")}"></label>
    <label class="fl">Attendance<select class="field" name="attendance">${opts(ATT, d.attendance)}</select></label>
    <label class="fl">Graduation year, or last year attended<input class="field" name="class_year" inputmode="numeric" maxlength="4" value="${v("class_year")}"></label>
    <label class="fl">Degree or area of study<input class="field" name="degree" value="${v("degree")}"></label>
    <label class="fl">Other HBCUs you attended<input class="field" name="others" placeholder="Separate with commas" value="${v("others")}"></label></div>
  <h3 class="h3">Your work</h3><div class="fgrid2">
    <label class="fl full">Occupation or title<input class="field" name="occupation" required value="${v("occupation")}"></label>
    <label class="fl">Employer or organization<input class="field" name="employer" value="${v("employer")}"></label>
    <label class="fl">Career level<select class="field" name="career_level"><option value="">Choose</option>${opts(HA.levels, d.career_level)}</select></label>
    <fieldset class="fl full catpick"><legend>Professional categories <small class="note">Choose every one that fits</small></legend>${HA.categories.map(c => `<label><input type="checkbox" name="categories" value="${esc(c)}"${(d.categories || []).includes(c) ? " checked" : ""}><span>${esc(c)}</span></label>`).join("")}</fieldset></div>
  <h3 class="h3">Your story</h3><div class="fgrid2">
    <label class="fl full">Professional accomplishments<small class="note">What are you proudest of, and what changed because of your work?</small><textarea class="field" name="accomplishments" required maxlength="5000" rows="6">${v("accomplishments")}</textarea></label>
    <label class="fl full">Leadership, mentorship and service<textarea class="field" name="service" maxlength="3000" rows="4">${v("service")}</textarea></label>
    <label class="fl full">What does carrying forward the HBCU legacy mean to you? (optional)<textarea class="field" name="legacy" maxlength="2000" rows="3">${v("legacy")}</textarea></label>
    <label class="fl">LinkedIn (optional)<input class="field" type="url" name="linkedin" placeholder="https://" value="${v("linkedin")}"></label>
    <label class="fl">Links that support your story (optional)<input class="field" name="links" placeholder="News stories, awards, your website" value="${v("links")}"></label></div>
  <input name="website_hp" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true">
  <label class="ck"><input type="checkbox" name="consent" required><span>My information is accurate, and HBCU Achievers may contact me and verify what I have shared. I understand that registration does not guarantee selection and that nothing will be published without my approval.</span></label>
  <div class="row-between"><span class="note" id="fSaved">Saved on this device as you type</span><button class="btn btn-gold" id="fGo">Submit my registration ${ARROW()}</button></div>
  <p class="ferr" id="fErr" role="alert"></p>
</form><aside><div class="panel"><h3>Good to know</h3><ul class="ticks"><li>Free to register</li><li>Merit-based, reviewed by people</li><li>Premium membership not required</li><li>Closes ${closeDay()}, 11:59 p.m. Eastern</li></ul></div>${countdown()}<div class="panel" style="margin-top:16px"><h3>Registering for someone else?</h3><p class="note" style="margin:0 0 14px">Send us their name and we will take it from there.</p><a class="btn btn-ghost btn-sm" href="#/nominate?for=whos-who">Nominate an HBCU Achiever</a></div></aside></div></section>`, bindRegister];
}
function bindRegister() {
  const f = $("#fReg"); if (!f) return; const S = HA.session || {};
  const vals = () => { const fd = new FormData(f), o = Object.fromEntries(fd); o.categories = fd.getAll("categories"); delete o.consent; delete o.website_hp; return o; };
  const other = () => $("[data-other]", f).hidden = f.school.value !== "__other"; other();
  let t; f.addEventListener("input", () => { other(); clearTimeout(t); t = setTimeout(() => { const v = vals(); store.set(DRAFT, v); if (S.user && HA.sb) sb().from("application_drafts").upsert({ user_id: S.user.id, data: v, updated_at: new Date().toISOString() }).then(({ error }) => { if (!error) $("#fSaved") && ($("#fSaved").textContent = "Saved to your account"); }); }, 600); });
  if (S.user && HA.sb && !store.get(DRAFT)) sb().from("application_drafts").select("data").maybeSingle().then(({ data }) => { if (data && $("#fReg")) { store.set(DRAFT, data.data); U().route(); } });
  f.onsubmit = async e => {
    e.preventDefault(); const err = m => { $("#fErr").textContent = m; };
    const bad = $$("[required]", f).find(i => i.type === "checkbox" ? !i.checked : !i.value.trim() || !i.checkValidity()) || (f.school.value === "__other" && !f.school_other.value.trim() && f.school_other);
    if (bad) { err(bad.type === "checkbox" ? "Please check the box to confirm." : "Please complete the highlighted field."); $$(".bad", f).forEach(x => x.classList.remove("bad")); bad.classList.add("bad"); bad.focus(); return; }
    const v = vals(); if (!v.categories.length) { err("Please choose at least one professional category."); $(".catpick", f).scrollIntoView({ block: "center" }); return; }
    const p = { ...v, school: v.school === "__other" ? v.school_other.trim() : v.school, other_schools: v.others.split(",").map(s => s.trim()).filter(Boolean), consent: true, website_hp: f.website_hp.value }; delete p.others; delete p.school_other;
    $("#fGo").disabled = true; err("");
    const { data, error } = HA.sb ? await sb().rpc("apply_founding", { p }) : { error: { message: "We could not reach the server. Your answers are saved on this device." } };
    if (error) { $("#fGo").disabled = false; return err(error.message); }
    markApplied(); store.del(DRAFT); if (S.user) sb().from("application_drafts").delete().eq("user_id", S.user.id).then(() => {});
    f.innerHTML = `<div class="ok-box"><span class="kicker">2027 Who's Who</span><h2 class="h2" style="margin:10px 0">${data.updated ? "Your registration is updated." : data.duplicate ? "We already have you." : "Your registration is in."}</h2><p>${data.duplicate ? "Someone registered with this email earlier, and that registration stands. To change it, sign in with the same email and submit again." : `Thank you, ${esc(v.full_name.split(" ")[0])}. The selection committee reviews registrations after ${closeDay()}. If you are selected, we will write to ${esc(v.email)}.`}</p><p class="note">Registration is not a selection and is separate from membership.</p><div class="hero-ctas"><a class="btn btn-gold" href="#/join">Build your free member profile ${ARROW()}</a><a class="btn btn-ghost" href="#/nominate?for=whos-who">Nominate someone else</a></div></div>`;
    f.scrollIntoView({ block: "start", behavior: "smooth" });
  };
}

/* ---------- honorees gallery: same records as the yearbook ---------- */
const G = { q: "", school: "", cat: "", st: "", dec: "", level: "" };
const face = e => { const s = e.snapshot || {}; return `<a class="yface" href="#/p/${esc(s.slug)}"><span class="yf-ph">${s.photo ? `<img src="${esc(s.photo)}" alt="${esc(s.name)}" loading="lazy" style="${posCss(s.pos)}">` : `<i>${esc((s.name || "?").split(" ").map(w => w[0]).join("").slice(0, 2))}</i>`}</span><b>${esc(s.name)}${s.credentials ? `, ${esc(s.credentials)}` : ""}</b><small>${esc([s.school, s.class_year && "’" + String(s.class_year).slice(2)].filter(Boolean).join(" "))}</small><em>${esc(s.headline)}</em></a>`; };
function vHonorees() {
  if (!D.entries.length) return [subnav("honorees") + `<section class="phead"><div class="wrap"><span class="kicker">Official Honorees</span><h1 class="h1">The first thousand names <span class="it gold-text">are still being written.</span></h1><p class="lede">No one has been selected yet. This page fills in once the committee has finished its review and each honoree has accepted and approved their entry.</p><div class="hero-ctas">${regBtn()}<a class="btn btn-ghost" href="#/yearbook">Preview the yearbook</a></div></div></section><section style="padding-bottom:120px"><div class="wrap"><div class="yframes" aria-hidden="true">${"<span></span>".repeat(12)}</div></div></section>`];
  const u = k => [...new Set(D.entries.map(e => e.snapshot[k]).filter(Boolean))].sort(), sel = (k, all, list) => `<select class="field" data-g="${k}" aria-label="${all}"><option value="">${all}</option>${opts(list, G[k])}</select>`;
  return [subnav("honorees") + `<section class="phead"><div class="wrap"><span class="kicker">Official Honorees · Class of 2027</span><h1 class="h1">Meet the <span class="it gold-text">Founding 1,000.</span></h1><p class="lede">Listed alphabetically. Membership and payment have no effect on this page.</p></div></section><section style="padding-bottom:120px"><div class="wrap"><div class="gfil"><input class="field" data-g="q" placeholder="Name, title or accomplishment" value="${esc(G.q)}">${sel("school", "All HBCUs", u("school"))}${sel("cat", "All professions", u("category"))}${sel("st", "All states", u("state"))}${sel("dec", "Any decade", [...new Set(u("class_year").map(y => String(y).slice(0, 3) + "0s"))])}${sel("level", "All career levels", u("level"))}</div><p class="count" id="gN"></p><div class="yfaces" id="gR"></div></div></section>`, () => {
    const draw = () => { const r = D.entries.filter(({ snapshot: s }) => (!G.q || [s.name, s.headline, s.statement, s.city].join(" ").toLowerCase().includes(G.q.toLowerCase())) && (!G.school || s.school === G.school) && (!G.cat || s.category === G.cat) && (!G.st || s.state === G.st) && (!G.level || s.level === G.level) && (!G.dec || String(s.class_year || "").slice(0, 3) === G.dec.slice(0, 3))).sort((a, b) => a.snapshot.name.localeCompare(b.snapshot.name)); $("#gN").innerHTML = `<b>${r.length}</b> honoree${r.length === 1 ? "" : "s"}`; $("#gR").innerHTML = r.map(face).join("") || `<p class="empty-sm">No one matches yet.</p>`; };
    $$("[data-g]").forEach(i => i.addEventListener("input", () => { G[i.dataset.g] = i.value; draw(); })); draw();
  }];
}

/* ======================================================================
   The digital yearbook: every page is built from the approved records
   ====================================================================== */
function bookPages() {
  const pg = [], add = (t, h, c = "") => { pg.push({ t, h, c }); return pg.length; }, E = D.entries, toc = [];
  add("Cover", cover({ cls: "page" }), "bare");
  add("Welcome", `<span class="yk">Welcome</span><h2>One Thousand Faces. One Thousand Stories. An Extraordinary Legacy.</h2><p>Every face has a story. Every accomplishment represents a journey. Every HBCU carries a legacy that extends far beyond its campus.</p><p>${E.length ? "The inaugural edition of Who's Who of HBCU Achievers brings together" : "The inaugural edition of Who's Who of HBCU Achievers will bring together"} 1,000 individuals whose professional accomplishments, leadership, innovation and service reflect the enduring influence of Historically Black Colleges and Universities.</p><p>Within these pages are the stories of educators, physicians, attorneys, entrepreneurs, military veterans, public servants, artists, innovators and community leaders. Some are nationally recognized, while others have quietly distinguished themselves through dedication, perseverance and an unwavering commitment to excellence.</p><p>This inaugural edition is more than a publication. It is a celebration of our institutions, a testament to our accomplishments and a historical record for generations to come.</p>`);
  const tocAt = pg.length; add("Contents", "");
  toc.push(["Our institutions", pg.length + 1]);
  const sch = eligible();
  add("Our institutions", `<span class="yk">The chapters</span><h2>The Institutions That Shaped Us. The People Who Carry Their Legacy.</h2><p>Every institution represented within these pages has contributed something distinctive to the American educational experience. Through generations of scholarship, leadership, service and perseverance, these campuses have helped shape individuals whose influence reaches far beyond their original classrooms.</p><p>We celebrate not only the accomplishments of their alumni and attendees, but also the institutions that helped make those accomplishments possible.</p>`, "wine");
  if (!E.length) {
    const by = {}; sch.forEach(s => (by[s.st] = by[s.st] || []).push(s)); const rows = Object.keys(by).sort().map(st => [st, by[st]]), pages = [[]]; let n = 0;
    rows.forEach(r => { if (n + r[1].length + 2 > 36 && pages[pages.length - 1].length) { pages.push([]); n = 0; } pages[pages.length - 1].push(r); n += r[1].length + 2; });
    pages.forEach((p, i) => add(`Chapter roster ${i + 1}`, `<span class="yk">Chapter roster</span><div class="ylist">${p.map(([st, l]) => `<div><b>${esc(st)}</b>${l.map(s => `<a href="#/school/${s.slug}">${esc(s.name)}</a>`).join("")}</div>`).join("")}</div>`));
    toc.push(["How honorees are chosen", pg.length + 1]);
    add("How honorees are chosen", `<span class="yk">Selection</span><h2>Earned, never bought.</h2><p>People from every profession and career stage are considered. A committee reviews each candidate's accomplishments, leadership and service.</p><p>Each honoree represents one primary institution. The aim is about ${camp().target} from each campus, and the class will never exceed 1,000.</p><p>No name appears here until the honoree accepts the recognition and approves the entry.</p><a class="ybtn" href="#/founding/criteria">Read the criteria</a>`);
    toc.push(["Your page", pg.length + 1]);
    add("Your page", `<span class="yk">This space is waiting</span><div class="yyou"><span></span><div><h2>Your story belongs here.</h2><p>${isOpen() ? `Register by ${closeDay()} to be considered.` : "Registration has closed. The committee is reviewing candidates."}</p>${isOpen() ? `<a class="ybtn" href="#/founding/register">Register for 2027</a>` : ""}</div></div>`);
  } else {
    D.features.forEach((f, i) => { const p = byId(f.profile_id); if (!i) toc.push(["Feature stories", pg.length + 1]); add(f.headline, `<div class="yfeat">${p && p.photo ? `<img src="${esc(p.photo)}" alt="${esc(p.name)}">` : ""}<span class="yk">Feature story</span><h2>${esc(f.headline)}</h2>${f.quote && f.quote_approved ? `<blockquote>${esc(f.quote)}</blockquote>` : ""}${esc(f.body).split(/\n\s*\n/).map(x => `<p>${x}</p>`).join("")}</div>`); });
    const groups = sch.concat(HA.schools.filter(s => !s.eligible)).map(s => [s, E.filter(e => e.institution === s.slug && !e.at_large)]).filter(x => x[1].length); const al = E.filter(e => e.at_large);
    if (al.length) groups.push([{ name: "At-Large Honorees", city: "", st: "" }, al]);
    groups.forEach(([s, l]) => { toc.push([s.name, pg.length + 1]); l = [...l].sort((a, b) => a.snapshot.name.localeCompare(b.snapshot.name));
      for (let i = 0; i < l.length; i += 6) add(s.name, `<header class="ychap"><span class="yk">${esc([s.city, s.st].filter(Boolean).join(", ") || "Across the HBCU community")}</span><h2>${esc(s.name)}</h2></header><div class="ygrid">${l.slice(i, i + 6).map(e => { const x = e.snapshot; return `<a href="#/p/${esc(x.slug)}"><span class="yf-ph">${x.photo ? `<img src="${esc(x.photo)}" alt="${esc(x.name)}" loading="lazy" style="${posCss(x.pos)}">` : ""}</span><b>${esc(x.name)}${x.credentials ? ", " + esc(x.credentials) : ""}</b><small>${esc([x.headline, x.class_year && "Class of " + x.class_year].filter(Boolean).join(" · "))}</small></a>`; }).join("")}</div>`); });
    toc.push(["Name index", pg.length + 1]); const at = n => pg.findIndex(p => p.h.includes(`#/p/${n}"`)) + 1, names = [...E].sort((a, b) => a.snapshot.name.split(" ").pop().localeCompare(b.snapshot.name.split(" ").pop()));
    for (let i = 0; i < names.length; i += 60) add("Name index", `<span class="yk">Name index</span><div class="yidx">${names.slice(i, i + 60).map(e => `<button data-to="${at(e.snapshot.slug)}">${esc(e.snapshot.name)}<i>${at(e.snapshot.slug)}</i></button>`).join("")}</div>`);
    toc.push(["Index by profession", pg.length + 1]); const cats = [...new Set(E.map(e => e.snapshot.category || "Other"))].sort(); for (let i = 0; i < cats.length; i += 6) add("Index by profession", `<span class="yk">Index by profession</span><div class="ylist">${cats.slice(i, i + 6).map(c => `<div><b>${esc(c)}</b>${E.filter(e => (e.snapshot.category || "Other") === c).slice(0, 14).map(e => `<a href="#/p/${esc(e.snapshot.slug)}">${esc(e.snapshot.name)}</a>`).join("")}</div>`).join("")}</div>`);
  }
  add("Credits", `<div class="yend">${sealBig}<p>Rooted in Legacy. Connected by Excellence. United in Purpose.</p><small>Who's Who of HBCU Achievers · Inaugural Edition 2027<br>Published by HBCU Achievers. Portraits appear with the permission of each honoree.</small></div>`, "wine");
  const per = 26, first = toc.slice(0, per); pg[tocAt].h = `<span class="yk">Contents</span><h2>In this edition</h2><div class="ytoc">${first.map(([t, n]) => `<button data-to="${n}">${esc(t)}<i>${n}</i></button>`).join("")}</div>${toc.length > per ? `<p class="ynote">Use the chapter menu above for every institution.</p>` : ""}`;
  return { pg, toc };
}
function vYearbook(parts, params) {
  const { pg, toc } = bookPages(), quiet = matchMedia("(prefers-reduced-motion:reduce)").matches, mode0 = store.get("ha-yb-mode") || (innerWidth < 760 || quiet ? "scroll" : "turn");
  const page = (p, i) => `<article class="ypage ${p.c}" data-n="${i + 1}" aria-label="Page ${i + 1}: ${esc(p.t)}"><div class="ypin">${p.h}</div>${p.c === "bare" ? "" : `<footer>${esc(p.t)}<b>${i + 1}</b></footer>`}</article>`;
  return [`<section class="phead yb-head"><div class="wrap"><span class="kicker">Who's Who of HBCU Achievers</span><h1 class="h1">The Founding 1,000 <span class="it gold-text">Inaugural Edition 2027</span></h1><p class="lede">${D.entries.length ? "Read it like a yearbook, or go straight to someone you know." : "The commemorative preview of our first annual publication. The honorees' chapters open after the class is announced."}</p>
  <div class="hero-ctas">${D.entries.length ? `<a class="btn btn-gold" href="#/founding/honorees">Meet the Founding 1,000</a>` : regBtn()}<a class="btn btn-ghost" href="#/schools">Browse by HBCU</a></div></div></section>
  <section class="yb-sec"><div class="wrap"><div class="yb-bar"><select class="field" id="ybToc" aria-label="Go to a chapter"><option value="1">Cover</option>${toc.map(([t, n]) => `<option value="${n}">${esc(t)}</option>`).join("")}</select><div class="view-tg" role="group" aria-label="Reading mode"><button data-m="turn">Page turn</button><button data-m="scroll">Scroll</button></div><button class="btn btn-ghost btn-sm" id="ybFull">Full screen</button></div>
  <div id="ybStage" class="yb-stage" tabindex="0" aria-label="Digital yearbook"></div><div class="yb-pg"><button class="btn btn-ghost btn-sm" id="ybPrev">Previous</button><span id="ybAt" aria-live="polite"></span><button class="btn btn-ghost btn-sm" id="ybNext">Next</button></div></div></section>`, () => {
    let mode = mode0, cur = Math.min(pg.length, Math.max(1, +params.get("page") || 1)), dir = 0; const st = $("#ybStage"), wide = () => innerWidth >= 900;
    const spread = n => !wide() || n === 1 || (n === pg.length && n % 2 === 0) ? [n] : n % 2 === 0 ? [n, n + 1].filter(x => x <= pg.length) : [n - 1, n];
    const draw = () => {
      $$("[data-m]").forEach(b => { b.classList.toggle("on", b.dataset.m === mode); b.setAttribute("aria-pressed", b.dataset.m === mode); }); st.className = "yb-stage " + mode; $(".yb-pg").hidden = mode === "scroll";
      if (mode === "scroll") { st.innerHTML = pg.map(page).join(""); return; }
      const s = spread(cur); cur = s[0]; st.innerHTML = `<div class="yspread ${s.length > 1 ? "two" : ""} ${dir > 0 ? "tn" : dir < 0 ? "tp" : ""}">${s.map(n => page(pg[n - 1], n - 1)).join("")}</div>`;
      $("#ybAt").textContent = `${s.length > 1 ? `Pages ${s[0]} and ${s[1]}` : `Page ${s[0]}`} of ${pg.length}`; $("#ybPrev").disabled = s[0] === 1; $("#ybNext").disabled = s[s.length - 1] === pg.length;
      const t = [...toc].reverse().find(x => x[1] <= s[s.length - 1]); $("#ybToc").value = t ? t[1] : 1;
    };
    const go = n => { dir = Math.sign(n - cur); cur = Math.min(pg.length, Math.max(1, n)); if (mode === "scroll") $(`[data-n="${cur}"]`, st).scrollIntoView({ block: "start", behavior: quiet ? "auto" : "smooth" }); else draw(); };
    const step = d => { const s = spread(cur), n = d > 0 ? s[s.length - 1] + 1 : s[0] - 1; if (n >= 1 && n <= pg.length) go(n); };
    $("#ybPrev").onclick = () => step(-1); $("#ybNext").onclick = () => step(1); $("#ybToc").onchange = e => go(+e.target.value);
    $$("[data-m]").forEach(b => b.onclick = () => { mode = b.dataset.m; store.set("ha-yb-mode", mode); dir = 0; draw(); });
    st.addEventListener("click", e => { const b = e.target.closest("[data-to]"); if (b) go(+b.dataset.to); });
    $("#ybFull").onclick = () => document.fullscreenElement ? document.exitFullscreen() : (st.requestFullscreen ? st.requestFullscreen() : U().toast("Full screen is not available on this device"));
    const key = e => { if (mode !== "turn" || e.target.closest("input,select,textarea")) return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }; addEventListener("keydown", key);
    let sx = null; st.addEventListener("touchstart", e => sx = e.touches[0].clientX, { passive: true }); st.addEventListener("touchend", e => { if (sx == null || mode !== "turn") return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); sx = null; });
    let w = wide(); const rs = () => { if (wide() !== w) { w = wide(); dir = 0; draw(); } }; addEventListener("resize", rs);
    U().cleanup().push(() => { removeEventListener("keydown", key); removeEventListener("resize", rs); }); draw(); document.title = "The Founding 1,000 Yearbook · HBCU Achievers";
  }];
}

/* ======================================================================
   One interest form for the tour, sponsors and Premium
   ====================================================================== */
const ASK = {
  tour_notify: ["Tour announcements", "Notify me when tour dates are announced", "City"], tour_rsvp: ["National Networking Tour", "I'm interested in attending", ""], tour_request: ["Request a tour stop", "Where should we visit next?", "Your city", 0, "What makes your city a good stop?"],
  tour_partner: ["Local partners", "Become a local event partner", "City", "Organization", "How would you like to help?"], tour_sponsor: ["Tour sponsors", "Sponsor a networking experience", "City", "Company", "What would you like to support?"], tour_alumni: ["Alumni associations", "Connect your alumni association with us", "City", "Association or chapter", "Tell us about your members"],
  event: ["Events", "I'm interested in attending", ""], premium: ["Premium membership", "Tell me when Premium opens", ""], sponsor: ["Partnerships", "Start a conversation", "", "Company or organization", "What would you like to support?"]
};
function ask(kind, ref = "", title = "") {
  const a = ASK[kind], S = HA.session || {}, m = S.me || {};
  U().sheet(`<span class="kicker">${a[0]}</span><h2 class="h3" style="margin:8px 0 18px">${esc(title || a[1])}</h2><form id="askF" class="fgrid2">
    <label class="fl full">Your name<input class="field" name="name" required autocomplete="name" value="${esc(m.full_name || "")}"></label><label class="fl full">Email<input class="field" type="email" name="email" required autocomplete="email" value="${esc((S.user || {}).email || "")}"></label>
    ${a[2] ? `<label class="fl full">${a[2]}<input class="field" name="city"${kind === "tour_request" ? " required" : ""}></label>` : ""}${a[3] ? `<label class="fl full">${a[3]}<input class="field" name="org" required></label>` : ""}${a[4] ? `<label class="fl full">${a[4]}<textarea class="field" name="message" rows="4" maxlength="2000"></textarea></label>` : ""}
    <input name="website_hp" tabindex="-1" autocomplete="off" class="hp" aria-hidden="true"><label class="ck full"><input type="checkbox" name="consent" required><span>HBCU Achievers may email me about this. I can ask to be removed at any time.</span></label>
    <button class="btn btn-gold full">Send ${ARROW()}</button><p class="ferr full" role="alert"></p></form>`, (d, close) => { const f = $("#askF", d); f.onsubmit = async e => { e.preventDefault(); const p = Object.fromEntries(new FormData(f)); p.consent = f.consent.checked; const b = $("button", f); b.disabled = true; const { error } = HA.sb ? await sb().rpc("inquire", { p: { ...p, kind, ref } }) : { error: { message: "We could not reach the server. Please try again." } }; if (error) { b.disabled = false; $(".ferr", f).textContent = error.message; return; } f.outerHTML = `<div class="ok-box"><h3 class="h3">Thank you, ${esc(p.name.split(" ")[0])}.</h3><p style="margin-top:8px">${kind.startsWith("tour") ? "You're on the list. We'll write when there is news." : "We have your note and will be in touch."}</p></div>`; }; });
}
document.addEventListener("click", e => { const b = e.target.closest("[data-ask-form]"); if (b) { e.preventDefault(); ask(b.dataset.askForm, b.dataset.ref || "", b.dataset.title || ""); } });

/* ======================================================================
   National Networking Tour
   ====================================================================== */
const stopWhen = t => t.starts_at ? new Date(t.starts_at).toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", timeZone: "America/New_York" }) : "Date & Venue To Be Announced";
const confirmed = t => ["Date Confirmed", "Registration Open", "Registration Closed", "Event Completed"].includes(t.status);
const stopCard = t => `<a class="stop rv" href="#/tour/${esc(t.slug)}"><small>${esc(t.state)}</small><b>${esc(t.city)}</b><span>${esc(confirmed(t) ? stopWhen(t) : t.status)}</span></a>`;
const milesFrom = (a, b) => { const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2; return 3959 * 2 * Math.asin(Math.sqrt(x)); };
const tourMap = () => `<div class="mapbox tourmap">${U().netMap(D.tour.map(t => ({ name: t.city, lng: +t.lng, lat: +t.lat, href: "#/tour/" + t.slug })))}</div>`;
const tourBtns = `<button class="btn btn-gold" data-ask-form="tour_notify">Notify Me When Tour Dates Are Announced</button><button class="btn btn-ghost" data-ask-form="tour_request">Request a Tour Stop in My City</button><button class="btn btn-ghost" data-ask-form="tour_partner">Become a Local Event Partner</button><button class="btn btn-ghost" data-ask-form="tour_sponsor">Sponsor a Networking Experience</button><button class="btn btn-ghost" data-ask-form="tour_alumni">Connect Your Alumni Association With Us</button>`;
const evening = ["Welcome reception", "Professional introductions", "Local professional spotlights", "HBCU business showcase", "Professional headshots", "Alumni association tables", "Community leadership conversations", "Founding 1,000 information"];
function vTour(parts) {
  const t = D.tour.find(x => x.slug === parts[1]); if (t) return vStop(t);
  return [`<section class="phead"><div class="wrap"><span class="kicker">HBCU Achievers National Networking Tour</span><h1 class="h1">Taking HBCU Excellence <span class="it gold-text">Beyond the Campus</span></h1><p class="lede">Different Campuses. Shared Legacy. One Powerful Network.</p></div></section>
<section class="sec" style="padding-top:10px"><div class="wrap essay"><div><h2 class="h2">The relationships were never only <span class="it">about the classroom.</span></h2></div><div class="prose"><p>They are renewed at homecomings, strengthened through alumni associations, carried into our professions and sustained through a shared commitment to community and achievement.</p><p>The HBCU Achievers National Networking Tour brings that spirit into cities across the nation. Through curated networking, professional introductions and community gatherings, HBCU alumni and attendees can reconnect, expand their professional relationships, celebrate accomplishments and support businesses within our community.</p><p>Whether you are a recent graduate, an established professional, an entrepreneur, a community leader or someone seeking to reconnect with the HBCU experience, we invite you to join us.</p></div></div></section>
<section class="sec" id="cities" style="padding-top:0"><div class="wrap"><div class="sec-head"><div><span class="kicker">Inaugural 2027 tour</span><h2 class="h2">${D.tour.length} proposed <span class="it">cities.</span></h2></div><p class="lede">These are proposed destinations. Dates and venues will be posted here once each one is confirmed.</p></div>${tourMap()}<div class="stops">${D.tour.map(stopCard).join("")}</div></div></section>
<section class="sec light"><div class="wrap"><div class="sec-head"><div><span class="kicker">More to come</span><h2 class="h2">Our Journey Is <span class="it">Just Beginning</span></h2></div><p class="lede">Additional cities will be announced soon. Don't see your city? Let us know where you would like HBCU Achievers to visit next.</p></div><div class="hero-ctas">${tourBtns}</div></div></section>
<section class="sec"><div class="wrap"><div class="sec-head"><div><span class="kicker">What to expect</span><h2 class="h2">An Evening of Excellence, <span class="it">Connection and Community</span></h2></div><p class="lede">Not a sales presentation. A well-run evening where people meet, talk and leave knowing someone new.</p></div><div class="crit">${evening.map((c, i) => `<div><i>${String(i + 1).padStart(2, "0")}</i><b>${c}</b></div>`).join("")}</div></div></section>`];
}
function vStop(t) {
  const near = HA.people.filter(p => p.lat && milesFrom(p, t) <= 60), feat = (t.featured || []).map(s => U().bySlug[s]).filter(Boolean), ppl = (feat.length ? feat : near).slice(0, 8), biz = (D.biz || []).filter(b => (t.city.toLowerCase().split(/[–, ]/)[0] || "~") === (b.city || "").toLowerCase().split(/[–, ]/)[0]), list = (h, l) => l && l.length ? `<div class="panel"><h3>${h}</h3><ul class="plain">${l.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div>` : "";
  return [`<section class="phead"><div class="wrap"><a class="linkish" href="#/tour">All tour cities</a><span class="kicker" style="display:flex;margin-top:22px">National Networking Tour · ${esc(t.state)}</span><h1 class="h1">${esc(t.city)}</h1><p class="lede">${esc(t.blurb)}</p>
  <div class="stop-facts"><div><small>Status</small><b>${esc(t.status)}</b></div><div><small>Date</small><b>${confirmed(t) ? esc(stopWhen(t)) : "To be announced"}</b></div><div><small>Venue</small><b>${confirmed(t) && t.venue ? esc(t.venue) : "To be announced"}</b>${confirmed(t) && t.address ? `<span>${esc(t.address)}</span>` : ""}</div></div>
  <div class="hero-ctas">${t.status === "Registration Open" && /^https:/.test(t.register_url) ? `<a class="btn btn-gold" href="${esc(t.register_url)}" target="_blank" rel="noopener">Register for ${esc(t.city)}</a>` : ["Event Completed", "Cancelled", "Registration Closed"].includes(t.status) ? "" : `<button class="btn btn-gold" data-ask-form="tour_rsvp" data-ref="${esc(t.slug)}" data-title="I'm interested in the ${esc(t.city)} stop">I'm interested in attending</button>`}<button class="btn btn-ghost" data-ask-form="tour_partner" data-ref="${esc(t.slug)}">Become a local partner</button><button class="btn btn-ghost" data-ask-form="tour_sponsor" data-ref="${esc(t.slug)}">Sponsor this stop</button></div></div></section>
<section class="sec" style="padding-top:30px"><div class="wrap">${t.details ? `<div class="prose">${esc(t.details).split(/\n\s*\n/).map(x => `<p>${x}</p>`).join("")}</div>` : ""}${t.recap ? `<div class="prose"><h2 class="h3">Recap</h2><p>${esc(t.recap)}</p></div>` : ""}${(t.photos || []).length ? `<div class="grid-cards">${t.photos.map(u => `<img src="${esc(u)}" alt="${esc(t.city)} event" loading="lazy" style="border-radius:14px">`).join("")}</div>` : ""}
  <div class="explore">${list("Participating alumni associations", t.associations)}${list("Local partners", t.partners)}${list("Sponsors", t.sponsors)}</div>
  ${ppl.length ? `<div class="sec-head" style="margin-top:40px"><div><span class="kicker">In the area</span><h2 class="h2">HBCU Achievers near ${esc(t.city)}</h2></div></div><div class="grid-cards">${ppl.map(U().yCard).join("")}</div>` : ""}
  ${biz.length ? `<div class="sec-head" style="margin-top:60px"><div><h2 class="h2">Local HBCU businesses</h2></div></div><div class="biz">${biz.map(HA.bizCard).join("")}</div>` : ""}
  <div class="explore" style="margin-top:60px">${isOpen() ? `<a class="etile dark" href="#/founding/register"><div><div class="h3">Register for the Founding 1,000</div><p>Open until ${closeDay()}.</p></div></a>` : ""}<a class="etile dark" href="#/join"><div><div class="h3">Join the network</div><p>A free professional profile in the national directory.</p></div></a><a class="etile dark" href="#/premium"><div><div class="h3">Premium membership</div><p>More visibility for your profile and business.</p></div></a></div></div></section>`, () => { document.title = `${t.city} · National Networking Tour · HBCU Achievers`; }];
}

/* ======================================================================
   Premium, Connect, professions
   ====================================================================== */
const price = () => "$" + (+D.settings.premium.price || 199);
const FREE = ["An approved professional profile", "A place in directory searches", "Connection requests and messages", "Eligibility for official recognition", "Founding 1,000 consideration", "Event information"];
const PREM = ["Priority placement in searches you match", "A turn in the rotating member features", "More visibility on your HBCU, city and profession pages", "Room for more photos and professional media", "Stronger business and service promotion", "Profile engagement analytics", "The Premium member designation"];
const plans = () => `<div class="pricing"><div class="plan side rv"><div class="mono">Standard Membership</div><div class="price"><b>Free</b></div><ul class="ticks">${FREE.map(x => `<li>${x}</li>`).join("")}</ul><a class="btn btn-ghost" href="#/join">Join the Network</a></div>
  <div class="plan main rv"><div class="mono" style="color:var(--gold)">Premium Membership</div><div class="price"><b class="gold-text">${price()}</b><span>per year</span></div><p style="color:var(--mute)">Everything in Standard, plus:</p><ul class="ticks">${PREM.map(x => `<li>${x}</li>`).join("")}</ul>${premBtn()}</div></div><p class="note">Premium is paid visibility. It is not an award, it does not affect who is selected for the Who's Who or the HBCU Achiever Awards, and it does not guarantee business, employment or referrals. If a Premium membership ends, your profile and any official recognition stay.</p>`;
const premBtn = () => D.settings.premium.checkout_url ? `<button class="btn btn-gold" data-buy>Become a Premium member ${ARROW()}</button><p class="note">Renews yearly at ${price()} until you cancel.</p>` : `<button class="btn btn-gold" data-ask-form="premium">Tell me when Premium opens</button><p class="note">Online payment is not open yet. Leave your email and we will write to you first.</p>`;
document.addEventListener("click", e => { if (!e.target.closest("[data-buy]")) return; const S = HA.session || {}; if (!S.me) { try { sessionStorage.setItem("ha-after", "#/premium"); } catch (x) { } U().toast("Sign in or join first, so we can link your membership"); setTimeout(() => location.hash = "#/login", 800); return; }
  const u = D.settings.premium.checkout_url; if (/^https:\/\/(buy|checkout)\.stripe\.com\//.test(u)) location.href = `${u}?client_reference_id=${S.me.id}`; else U().toast("Checkout is not set up yet"); });
const vPremium = () => [`<section class="phead"><div class="wrap"><span class="kicker">Premium Membership</span><h1 class="h1">Your Accomplishments <span class="it gold-text">Deserve to Be Seen</span></h1><p class="lede">The relationships we build throughout our professional journeys often open doors to new opportunities, meaningful collaborations and lasting impact. Premium membership is for people who want to be easier to find.</p></div></section><section class="sec light" style="padding-top:70px"><div class="wrap">${plans()}</div></section>
<section class="sec"><div class="wrap essay"><div><span class="kicker">How it works</span><h2 class="h2">Visible, and <span class="it">clearly labeled.</span></h2></div><div class="prose"><p>When someone searches for a profession, a city or an HBCU, Premium members who match appear first. If you do not match the search, you do not appear.</p><p>Members with equal standing take turns. The site keeps track of who has been shown and gives the next turn to whoever has been seen least.</p><p>Visitors can always sort another way, and every paid placement says so.</p></div></div>${premiumRail("home") ? `<div class="wrap" style="margin-top:60px">${premiumRail("home")}</div>` : ""}</section>`];
function vConnect() {
  const S = HA.session || {}, tiles = [["Fellow alumni", "Find classmates and people from your campus.", "#/schools"], ["Your profession", "Meet people who do what you do.", "#/professions"], ["Your city", "See who is nearby.", "#/find?near=1"], ["Mentors", "Find someone open to mentoring, or offer it yourself.", "#/find?mentor=1"], ["Speakers", "Find people available to speak.", "#/find?speaking=1"], ["Events", "Meet in person on the national tour.", "#/tour"]];
  return [`<section class="phead"><div class="wrap"><span class="kicker">HBCU Achievers Connect</span><h1 class="h1">When We Connect, <span class="it gold-text">We All Advance</span></h1><p class="lede">Some of the most meaningful opportunities in our professional lives begin with a conversation, an introduction or a shared experience.</p><div class="hero-ctas">${S.me ? `<a class="btn btn-gold" href="#/me/network">Open my network ${ARROW()}</a>` : `<a class="btn btn-gold" href="#/join">Join the Network ${ARROW()}</a><a class="btn btn-ghost" href="#/login">Sign In</a>`}</div></div></section>
<section class="sec light" style="padding-top:80px"><div class="wrap"><div class="explore">${tiles.map(t => `<a class="etile" href="${t[2]}"><div><div class="h3">${t[0]}</div><p>${t[1]}</p></div></a>`).join("")}</div></div></section>
<section class="sec"><div class="wrap essay"><div><h2 class="h2">You decide <span class="it">who reaches you.</span></h2></div><div class="prose"><p>Members can send connection requests, ask for mentorship or an introduction, save profiles and exchange messages once both people have agreed to connect.</p><p>You can accept or decline any request, block someone or report a profile. Your email stays private unless you choose to share it with signed-in members.</p></div></div>${premiumRail("home") ? `<div class="wrap" style="margin-top:60px">${premiumRail("home")}</div>` : ""}</section>`];
}
const vProfessions = () => [`<section class="phead"><div class="wrap"><span class="kicker">Discover by profession</span><h1 class="h1">Excellence Across <span class="it gold-text">Every Profession</span></h1><p class="lede">The influence of the HBCU experience extends across every sector of society: educators shaping future generations, healthcare professionals improving lives, entrepreneurs creating opportunities and public servants strengthening institutions.</p></div></section><section style="padding-bottom:120px"><div class="wrap"><div class="profs">${HA.categories.map(c => { const n = HA.people.filter(p => (p.cats || [p.cat]).includes(c)).length; return `<a href="#/find?cat=${encodeURIComponent(c)}"><b>${esc(c)}</b><span>${n || ""}</span></a>`; }).join("")}</div></div></section>`];

/* ---------- city and ZIP lookup (public U.S. ZIP service). City level only, never an address. ---------- */
const geo = {
  async zip(z) { const r = await fetch("https://api.zippopotam.us/us/" + encodeURIComponent(z)); if (!r.ok) throw new Error("We couldn't find that ZIP code"); const p = (await r.json()).places[0]; return { lat: +p.latitude, lng: +p.longitude, label: `${p["place name"]}, ${p["state abbreviation"]}` }; },
  async city(c, st) { const r = await fetch(`https://api.zippopotam.us/us/${encodeURIComponent(st.toLowerCase())}/${encodeURIComponent(c.toLowerCase())}`); if (!r.ok) return null; const ps = (await r.json()).places || [], a = k => ps.reduce((s, p) => s + +p[k], 0) / ps.length; return ps.length ? { lat: +a("latitude").toFixed(2), lng: +a("longitude").toFixed(2) } : null; }
};
HA.metros = [["Atlanta", 33.75, -84.39], ["Baltimore", 39.29, -76.61], ["Baton Rouge", 30.45, -91.19], ["Birmingham", 33.52, -86.8], ["Charlotte", 35.23, -80.84], ["Chicago", 41.88, -87.63], ["Columbia, SC", 34, -81.03], ["Dallas–Fort Worth", 32.8, -96.95], ["Detroit", 42.33, -83.05], ["Greensboro", 36.07, -79.79], ["Houston", 29.76, -95.37], ["Jackson, MS", 32.3, -90.18], ["Los Angeles", 34.05, -118.24], ["Memphis", 35.15, -90.05], ["Miami", 25.76, -80.19], ["Montgomery", 32.37, -86.3], ["Nashville", 36.16, -86.78], ["New Orleans", 29.95, -90.07], ["New York", 40.71, -74], ["Philadelphia", 39.95, -75.16], ["Raleigh–Durham", 35.88, -78.79], ["Richmond", 37.54, -77.44], ["Tallahassee", 30.44, -84.28], ["Tampa", 27.95, -82.46], ["Virginia Beach–Norfolk", 36.85, -76.1], ["Washington, D.C.", 38.91, -77.04]];

HA.F = { load, afterRoute, bindRails, chips, recognition, premiumRail, premiumRank, impressions, premiumPool, cover, sealBig, EMB, countdown, regBtn, isOpen, closeDay, camp, plans, price, stopCard, tourMap, tourBtns, milesFrom, geo, schoolOptions, opts, ask, posCss, face, byId, pop, shouldPop, checkApplied, eligible, slugify, store, awardsOf, D };
HA.ext = Object.assign(HA.ext || {}, { founding: vFounding, yearbook: vYearbook, tour: vTour, premium: vPremium, connect: vConnect, professions: vProfessions });
})();
