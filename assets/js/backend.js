/* HBCU Achievers · backend layer (Supabase): sign-in, member area (#/me), staff Talent Desk (#/desk) */
(() => {
const CFG = window.HA_CONFIG || {};
if (!CFG.url || !window.supabase) return;
const sb = window.supabase.createClient(CFG.url, CFG.anon, { auth: { flowType: "pkce", detectSessionInUrl: true, persistSession: true } });
HA.sb = sb;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const U = () => HA.ui;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const S = { user: null, me: null, roles: [], staff: false, admin: false };
HA.session = S;

const STAGES = [["identified", "Identified"], ["research", "Research Pending"], ["review", "Under Review"], ["verified", "Verified"], ["approved", "Approved for Invitation"], ["invited", "Invited"], ["accepted", "Accepted"], ["profile_submitted", "Profile Submitted"], ["profile_approved", "Profile Approved"], ["published", "Published"]];
const ASIDE = [["followup", "Needs follow-up"], ["incomplete", "Incomplete"], ["unverified", "Could not verify"], ["declined", "Declined"], ["archived", "Archived"]];
const stageAt = k => STAGES.findIndex(s => s[0] === k);
const STATUS = { draft: ["Draft", "mute"], submitted: ["Submitted", "gold"], in_review: ["In review", "gold"], changes_requested: ["Changes requested", "wine"], approved: ["Approved", "ok"], published: ["Published", "ok"], rejected: ["Not approved", "wine"] };
const pill = st => { const [t, c] = STATUS[st] || [st, "mute"]; return `<span class="pill pill-${c}">${t}</span>`; };
const fmt = d => d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "";
const ago = d => { if (!d) return ""; const m = (Date.now() - new Date(d)) / 6e4; return m < 60 ? Math.max(1, m | 0) + "m" : m < 1440 ? (m / 60 | 0) + "h" : (m / 1440 | 0) + "d"; };
const initials = n => (n || "?").replace(/^(Dr\.|Congresswoman|Rev\.|Hon\.)\s+/i, "").split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join("").toUpperCase();
const slugify = s => (s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const log = (action, target = "", detail = {}) => S.staff && sb.from("audit_log").insert({ action, target, detail }).then(() => {});
const fail = (e, m = "Something went wrong") => { console.warn(e); U().toast(e?.message ? `${m}: ${e.message}` : m); return false; };

/* ---------- map a database row onto the shape the public app uses ---------- */
function toPerson(r, base = {}) {
  return Object.assign(base, {
    id: r.id, slug: r.slug, real: true, name: r.full_name || base.name || "New member", initials: initials(r.full_name || base.name),
    photo: r.photo_url || base.photo || "", headline: r.headline || base.headline || "", about: r.about || base.about || "",
    school: r.school || base.school || "", affiliation: r.affiliation || base.affiliation, cls: r.class_year || base.cls || "",
    greek: r.organization || base.greek || "", cat: HA.catName(r.category || base.cat), level: r.career_level || base.level,
    city: r.city || base.city || "", st: r.state || base.st || "", business: r.business || base.business || "", businessUrl: r.website || base.businessUrl || "",
    mentor: r.mentor, honoree: r.is_honoree ? (r.honoree_year || base.honoree || true) : base.honoree, member: r.membership_status === "active",
    premium: r.membership_status === "active" && !!r.membership_expires && r.membership_expires >= new Date().toISOString().slice(0, 10), whosWho: r.whos_who || [], published: r.published_at,
    cats: r.categories?.length ? r.categories.map(HA.catName) : [HA.catName(r.category || base.cat)].filter(Boolean), credentials: r.credentials || "", degree: r.degree || "", employer: r.employer || "", otherSchools: r.other_schools || [],
    accomplishments: r.accomplishments || "", community: r.community || "", memberships: r.memberships || "", services: r.services || "", speaking: !!r.speaking, interests: r.interests || [], open: r.open_to_connect, lat: r.lat, lng: r.lng, showEmail: !!r.show_email,
    claimed: !!r.user_id, tone: base.tone || [345 - (r.full_name || "").length * 7 % 90, 42],
    memberNo: r.member_no || base.memberNo, cardPhoto: r.card_photo_url || "", cardPos: r.card_pos || "50% 22%", cardTheme: r.card_theme || "crimson",
    skills: r.skills?.length ? r.skills.map(x => [x, 0]) : base.skills, socials: r.socials || {}, linkedin: r.linkedin || "",
    intro: r.intro_url ? { url: r.intro_url, poster: r.intro_poster || "", secs: r.intro_secs, kind: r.intro_kind || "file", vtt: r.intro_vtt || "" } : base.intro
  });
}
async function loadPublished() {
  const data = []; let error = null;
  for (let at = 0; ; at += 500) {
  const r = await sb.from("profiles").select("*, legacy_entries(kind,title,detail,year,position), honors(title), profile_media(url,caption,year,w,h,position), profile_features(kind,title,outlet,url,image_url,date,blurb,position)").eq("status", "published").order("created_at").order("id").range(at, at + 499);
    if (r.error) { error = r.error; break; } data.push(...r.data); if (r.data.length < 500) break;
  }
  if (error) throw error;
  const P = HA.people, by = U().bySlug;
  for (const r of data) {
    const base = by[r.slug];
    const p = toPerson(r, base || {});
    if (r.legacy_entries?.length) p.legacy = r.legacy_entries.sort((a, b) => a.position - b.position).map(e => [e.kind, e.title, e.detail, e.year || ""]);
    if (r.honors?.length) p.honors = r.honors.map(h => h.title);
    const byPos = (a, b) => a.position - b.position;
    p.media = (r.profile_media || []).sort(byPos); p.features = (r.profile_features || []).sort(byPos);
    if (!base) { P.push(p); by[p.slug] = p; }
  }
}
async function loadMe() {
  const { data: { session } } = await sb.auth.getSession();
  S.user = session?.user || null; S.me = null; S.roles = [];
  if (S.user) {
    const [{ data: me }, { data: roles }] = await Promise.all([
      sb.from("profiles").select("*").eq("user_id", S.user.id).maybeSingle(),
      sb.from("user_roles").select("role").eq("user_id", S.user.id)
    ]);
    S.me = me; if (me) { const { data: pv } = await sb.from("profile_private").select("editor_note,phone").eq("profile_id", me.id).maybeSingle(); me.editor_note = pv?.editor_note || ""; me.phone = pv?.phone || ""; }
    S.roles = (roles || []).map(r => r.role);
    const meta = S.user.user_metadata || {};
    if (me && meta.pending_join && meta.pending_join.upd) {
      const pj = meta.pending_join, upd = Object.assign({}, pj.upd);
      if (me.status !== "draft") delete upd.status;
      const { error } = await sb.from("profiles").update(upd).eq("id", me.id);
      if (!error) {
        if (pj.claim) sb.from("nominations").insert({ nominee: upd.full_name || "", award: "Claim request", nominee_role: pj.claim, why: `Claim request for /p/${pj.claim} from ${S.user.email}`, nominator_name: upd.full_name || "", nominator_email: S.user.email });
        await sb.auth.updateUser({ data: { pending_join: null } });
        const { data: fresh } = await sb.from("profiles").select("*").eq("id", me.id).maybeSingle(); S.me = fresh ? { ...fresh, editor_note: me.editor_note, phone: me.phone } : me;
        setTimeout(() => { U().toast("Email confirmed. Your page is in review."); if (location.hash !== "#/me") location.hash = "#/me"; }, 400);
      }
    } else if (me && !me.full_name && meta.full_name) {
      await sb.from("profiles").update({ full_name: meta.full_name }).eq("id", me.id); S.me = Object.assign({}, me, { full_name: meta.full_name });
    }
  }
  S.staff = S.roles.length > 0; S.admin = S.roles.includes("admin");
  paintNav();
}
function paintNav() {
  const cta = $(".nav-cta"); if (!cta) return;
  $("#acct")?.remove(); $("#dAcct")?.remove();
  const join = cta.querySelector('a[href="#/join"]');
  const el = document.createElement("div"); el.id = "acct"; el.className = "acct";
  if (!S.user) { el.innerHTML = `<a class="btn btn-ghost btn-sm" href="#/login">Sign in</a>`; if (join) join.style.display = ""; }
  else {
    const n = S.me?.full_name || S.user.email;
    el.innerHTML = `<button class="acct-btn" aria-label="Account menu" aria-haspopup="menu" aria-expanded="false">${S.me?.photo_url ? `<img src="${esc(S.me.photo_url)}" alt="">` : `<span>${esc(initials(n))}</span>`}</button>
      <div class="acct-menu" role="menu"><div class="acct-who"><b>${esc(n)}</b><small>${esc(S.user.email)}</small></div>
      <a href="#/me" role="menuitem">My profile dashboard</a>${S.me?.status === "published" ? `<a href="#/p/${esc(S.me.slug)}" role="menuitem">View my public page</a>` : ""}
      ${S.staff ? `<a href="#/desk" role="menuitem" class="acct-desk">Talent Desk <em>${S.admin ? "Admin" : S.roles[0]}</em></a>` : ""}
      <button data-signout role="menuitem">Sign out</button></div>`;
    if (join) join.style.display = "none";
  }
  cta.insertBefore(el, cta.firstChild);
  const dr = $("#drawer"); if (dr) { const a = document.createElement("a"); a.id = "dAcct"; a.href = S.user ? (S.staff ? "#/desk" : "#/me") : "#/login"; a.textContent = S.user ? (S.staff ? "Talent Desk" : "My profile") : "Sign in"; dr.insertBefore(a, dr.querySelector(".btn-gold")); }
}
document.addEventListener("click", e => {
  const b = e.target.closest(".acct-btn"); const m = $(".acct-menu");
  if (b) { m.classList.toggle("open"); b.setAttribute("aria-expanded", m.classList.contains("open")); return; }
  if (m && !e.target.closest(".acct-menu")) m.classList.remove("open");
  if (e.target.closest("[data-signout]")) { sb.auth.signOut().then(() => { location.hash = "#/"; location.reload(); }); }
});

HA.boot = async () => {
  await Promise.all([loadPublished().catch(e => console.warn("profiles", e)), loadMe(), HA.F.load()]);
  // never await Supabase calls inside this callback (supabase-js auth lock deadlock): defer them
  sb.auth.onAuthStateChange((ev, session) => setTimeout(async () => {
    if ((ev === "SIGNED_IN" && session?.user?.id !== S.user?.id) || ev === "SIGNED_OUT") {
      const was = S.user?.id; await loadMe();
      if (ev === "SIGNED_IN" && !was && !S.joining) { const to = sessionStorage.getItem("ha-after") || (S.staff ? "#/desk" : "#/me"); sessionStorage.removeItem("ha-after"); if (location.hash !== to) location.hash = to; else U().route(); }
    }
  }, 0));
  if (location.search.includes("code=")) history.replaceState(null, "", location.pathname + (location.hash || "#/me"));
};

/* ======================================================================
   Sign in
   ====================================================================== */
const need = (to, fn) => (...a) => S.user ? fn(...a) : (sessionStorage.setItem("ha-after", to), vLogin());
function vLogin() {
  return [`
<section class="phead"><div class="wrap"><span class="kicker">Members &amp; staff</span><h1 class="h1">Welcome <span class="it gold-text">back.</span></h1><p class="lede">Sign in to build your profile, see who is finding you and answer requests. Staff land on the Talent Desk.</p></div></section>
<section style="padding-bottom:120px"><div class="wrap" style="max-width:560px">
  <form id="loginForm" class="panel" style="padding:34px">
    <div class="seg" role="tablist"><button type="button" class="on" data-mode="in">Sign in</button><button type="button" data-mode="up">Create account</button><button type="button" data-mode="link">Email me a link</button></div>
    <label class="fl" data-for="up" hidden>Full name<input class="field" name="name" autocomplete="name"></label>
    <label class="fl">Email<input class="field" type="email" name="email" required autocomplete="email"></label>
    <label class="fl" data-for="in up">Password<input class="field" type="password" name="password" minlength="8" autocomplete="current-password"></label>
    <button class="btn btn-gold" style="width:100%;justify-content:center;margin-top:8px" id="lgo">Sign in</button>
    <p class="note" id="lmsg" style="margin-top:14px">New here? Honorees and invited achievers: create an account with the same email we contacted you at and your page is linked automatically.</p>
    <button type="button" class="linkish" id="lforgot">Forgot password?</button>
  </form>
</div></section>`, () => {
    const f = $("#loginForm"); let mode = "in";
    const set = m => { mode = m; $$(".seg button", f).forEach(b => b.classList.toggle("on", b.dataset.mode === m));
      $$("[data-for]", f).forEach(l => l.hidden = !l.dataset.for.split(" ").includes(m));
      f.password.required = m !== "link"; f.password.autocomplete = m === "up" ? "new-password" : "current-password";
      $("#lgo").textContent = { in: "Sign in", up: "Create my account", link: "Send my sign-in link" }[m]; };
    $$(".seg button", f).forEach(b => b.onclick = () => set(b.dataset.mode));
    $("#lforgot").onclick = async () => { if (!f.email.value) return U().toast("Enter your email first"); const { error } = await sb.auth.resetPasswordForEmail(f.email.value, { redirectTo: location.origin + location.pathname + "#/me" }); error ? fail(error) : ($("#lmsg").textContent = "Check your inbox for a reset link."); };
    f.onsubmit = async e => {
      e.preventDefault(); const btn = $("#lgo"); btn.disabled = true; const email = f.email.value.trim(), password = f.password.value;
      try {
        if (mode === "in") { const { error } = await sb.auth.signInWithPassword({ email, password }); if (error) throw error; }
        else if (mode === "up") {
          const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname, data: f.name.value ? { full_name: f.name.value.trim() } : {} } }); if (error) throw error;
          if (!data.session) { $("#lmsg").textContent = "Almost there. Confirm your email from the message we just sent, then sign in."; btn.disabled = false; return; }
          if (f.name.value) { await loadMe(); await sb.from("profiles").update({ full_name: f.name.value.trim() }).eq("id", S.me.id); }
        } else { const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } }); if (error) throw error; $("#lmsg").textContent = "Link sent. Open it on this device to sign in."; btn.disabled = false; return; }
      } catch (er) { btn.disabled = false; $("#lmsg").textContent = er.message === "Invalid login credentials" ? "That email and password don’t match. Try again or use “Email me a link.”" : er.message; }
    };
  }];
}

/* ======================================================================
   Member dashboard  #/me/<tab>
   ====================================================================== */
const ME_TABS = [["profile", "Profile builder"], ["activity", "Activity"], ["network", "Network"], ["yearbook", "Yearbook"], ["business", "Business"], ["membership", "Membership"]];
function vMe(parts) {
  if (!S.me) return [`<section class="phead"><div class="wrap"><h1 class="h2">Setting up your page…</h1><p class="lede">If this doesn’t change in a moment, refresh.</p></div></section>`, () => setTimeout(() => loadMe().then(U().route), 1200)];
  if (parts[1] === "inbox") parts[1] = "network";
  const tab = ME_TABS.some(t => t[0] === parts[1]) ? parts[1] : "profile";
  const m = S.me, done = completeness(m);
  return [`
<section class="dash-head"><div class="wrap dash-head-in">
  <div class="dash-id">${photoEl(m, 84)}<div><span class="kicker">My profile</span><h1 class="h2">${esc(m.full_name || "Your name")}</h1><div class="dash-meta">${pill(m.status)}${m.verified ? '<span class="pill pill-ok">Verified</span>' : ""}${m.is_honoree ? `<span class="pill pill-gold">${m.honoree_year || ""} Award Recipient</span>` : ""}${(m.whos_who || []).map(y => `<span class="pill pill-gold">${y === 2027 ? "Founding 1,000" : "Who's Who " + y}</span>`).join("")}<span class="pill pill-mute">${memberLabel(m)}</span></div></div></div>
  <div class="dash-ring" style="--p:${done.pct}"><b>${done.pct}%</b><small>complete</small></div>
</div>
${m.status === "changes_requested" && m.editor_note ? `<div class="wrap"><div class="ed-note"><b>Note from the editors</b><p>${esc(m.editor_note)}</p></div></div>` : ""}
<div class="wrap"><nav class="dtabs">${ME_TABS.map(([k, t]) => `<a href="#/me/${k}" class="${k === tab ? "on" : ""}">${t}</a>`).join("")}${S.staff ? '<a href="#/desk" class="to-desk">Talent Desk →</a>' : ""}</nav></div></section>
<section class="dash-body"><div class="wrap" id="meBody"><div class="skel"></div></div></section>`, () => ({ profile: meProfile, activity: meActivity, network: HA.meMore.network, yearbook: HA.meMore.yearbook, business: HA.meMore.business, membership: meMembership })[tab]($("#meBody"))];
}
const memberLabel = m => ({ active: "Premium" + (m.membership_expires ? " · renews " + fmt(m.membership_expires) : ""), comped: "Standard", expired: "Standard, Premium ended", none: "Standard" })[m.membership_status] || m.membership_status;
const photoEl = (m, s) => `<div class="av" style="--s:${s}px;--h1:345;--h2:42">${esc(initials(m.full_name))}${m.photo_url ? `<img src="${esc(m.photo_url)}" alt="">` : ""}</div>`;
function completeness(m, extra = {}) {
  const checks = [["Photo", m.photo_url], ["Name", m.full_name], ["Headline", m.headline], ["HBCU", m.school], ["Class year or affiliation", m.class_year || /Attended|Faculty/.test(m.affiliation)], ["Category", m.category], ["City", m.city], ["About (80+ characters)", (m.about || "").length >= 80], ["Legacy Line (2+ entries)", (extra.legacy ?? 2) >= 2]];
  const miss = checks.filter(c => !c[1]).map(c => c[0]);
  return { pct: Math.round((checks.length - miss.length) / checks.length * 100), miss };
}

async function meProfile(box) {
  const m = S.me;
  const [{ data: leg }, { data: hon }, { data: med }, { data: fea }] = await Promise.all([
    sb.from("legacy_entries").select("*").eq("profile_id", m.id).order("position"), sb.from("honors").select("*").eq("profile_id", m.id),
    sb.from("profile_media").select("*").eq("profile_id", m.id).order("position"), sb.from("profile_features").select("*").eq("profile_id", m.id).order("position")]);
  const opt = (list, v) => list.map(o => `<option${o === v ? " selected" : ""}>${esc(o)}</option>`).join("");
  const locked = ["submitted", "in_review"].includes(m.status);
  box.innerHTML = `
<div class="dash-grid">
<form id="pf" class="dash-main">
  ${locked ? `<div class="banner-gold">Your page is with the editors. You can keep editing; changes save to your draft and go out with your review.</div>` : ""}
  <div class="panel"><h3 class="h3">Photo &amp; identity</h3>
    <div class="photo-row">${photoEl(m, 96)}<div><label class="btn btn-ghost btn-sm" style="cursor:pointer">Upload a photo<input type="file" accept="image/*" id="pfPhoto" hidden></label><p class="note">A clear, professional headshot, JPG or PNG. You’ll frame it next so your whole head shows.</p></div></div>
    <div class="fgrid2">
      <label class="fl">Full name<input class="field" name="full_name" value="${esc(m.full_name)}" required></label><label class="fl">Credentials<input class="field" name="credentials" value="${esc(m.credentials)}" maxlength="60" placeholder="Ph.D., CPA"></label>
      <label class="fl full">Headline<input class="field" name="headline" value="${esc(m.headline)}" maxlength="120" placeholder="Founder & CEO, Johnson Logistics Group"></label>
      <label class="fl">HBCU<select class="field" name="school"><option value="">Choose</option>${opt(HA.schools.map(s => s.name), m.school)}</select></label>
      <label class="fl">Affiliation<select class="field" name="affiliation">${opt(["Alumnus / Alumna", "Attended", "Current student", "Faculty / Staff", "Honoree"], m.affiliation)}</select></label>
      <label class="fl">Class year<input class="field" name="class_year" value="${esc(m.class_year)}" maxlength="4" inputmode="numeric"></label>
      <label class="fl">Degree or area of study<input class="field" name="degree" value="${esc(m.degree)}"></label>
      <label class="fl">Campus organization<input class="field" name="organization" value="${esc(m.organization)}" placeholder="Fraternity, sorority, band…"></label>
      <label class="fl">Other HBCUs you attended<input class="field" name="other_schools" value="${esc((m.other_schools || []).join(", "))}" placeholder="Separate with commas"></label>
    </div></div>
  <div class="panel"><h3 class="h3">Work</h3><div class="fgrid2">
      <fieldset class="fl full catpick"><legend>Professional categories <small class="note">Choose every one that fits. The first is your main one.</small></legend>${HA.categories.map(c => `<label><input type="checkbox" name="cats" value="${esc(c)}"${(m.categories?.length ? m.categories : [m.category]).map(HA.catName).includes(c) ? " checked" : ""}><span>${esc(c)}</span></label>`).join("")}</fieldset>
      <label class="fl">Employer<input class="field" name="employer" value="${esc(m.employer)}"></label>
      <label class="fl">Career level<select class="field" name="career_level"><option value="">Choose</option>${opt(HA.levels, m.career_level)}</select></label>
      <label class="fl">City<input class="field" name="city" value="${esc(m.city)}"></label>
      <label class="fl">State<input class="field" name="state" value="${esc(m.state)}" maxlength="2"></label>
      <label class="fl">Business<input class="field" name="business" value="${esc(m.business)}"></label>
      <label class="fl">Website<input class="field" name="website" value="${esc(m.website)}" placeholder="https://"></label>
      <label class="fl full">LinkedIn<input class="field" name="linkedin" value="${esc(m.linkedin)}" placeholder="https://linkedin.com/in/…"></label>
      <label class="fl full">About<textarea class="field" name="about" rows="6" maxlength="1600" placeholder="What you do, who you serve and what you’re proud of.">${esc(m.about)}</textarea><small class="count-hint"><span id="aboutN">${(m.about || "").length}</span>/1600</small></label>
      <label class="fl full">Professional accomplishments<textarea class="field" name="accomplishments" rows="4" maxlength="3000">${esc(m.accomplishments)}</textarea></label>
      <label class="fl full">Leadership and professional memberships<textarea class="field" name="memberships" rows="3" maxlength="1500">${esc(m.memberships)}</textarea></label>
      <label class="fl full">Community involvement and giving back<textarea class="field" name="community" rows="3" maxlength="1500">${esc(m.community)}</textarea></label>
      <label class="fl full">Services you offer<textarea class="field" name="services" rows="3" maxlength="1500">${esc(m.services)}</textarea></label>
  </div></div>
  <div class="panel"><div class="row-between"><h3 class="h3">Legacy Line</h3><button type="button" class="btn btn-ghost btn-sm" id="legAdd">+ Add a milestone</button></div><p class="note">Your timeline, from campus to now. Drag order: top is earliest.</p><div id="legList" class="leg-list"></div></div>
  <div class="panel"><div class="row-between"><h3 class="h3">Honors &amp; awards</h3><button type="button" class="btn btn-ghost btn-sm" id="honAdd">+ Add an honor</button></div><div id="honList" class="leg-list"></div></div>
  <div id="pfMore"></div>
  <div class="panel"><h3 class="h3">Networking &amp; privacy</h3>
    <label class="fl full">Networking interests<input class="field" name="interests" value="${esc((m.interests || []).join(", "))}" placeholder="Mentoring, Real estate investing, Public speaking"></label>
    <label class="toggle fl full">Members may send me connection requests<input type="checkbox" name="open_to_connect"${m.open_to_connect !== false ? " checked" : ""}><i></i></label>
    <label class="toggle fl full">I'm available for speaking engagements<input type="checkbox" name="speaking"${m.speaking ? " checked" : ""}><i></i></label>
    <label class="toggle fl full">I’m open to mentoring students and early-career professionals<input type="checkbox" name="mentor"${m.mentor ? " checked" : ""}><i></i></label>
    <label class="toggle fl full">Show my email to signed-in members<input type="checkbox" name="show_email"${m.show_email ? " checked" : ""}><i></i></label>
  </div>
  <div class="savebar"><span id="saveState" class="note">All changes saved</span><div style="display:flex;gap:10px"><button type="button" class="btn btn-ghost" id="pfSave">Save draft</button><button type="button" class="btn btn-gold" id="pfSubmit">${m.status === "published" ? "Submit changes for review" : "Submit for review"}</button></div></div>
</form>
<aside class="dash-side"><div class="mono" style="color:var(--gold);margin-bottom:12px">Live preview</div><div id="pfPrev"></div><div class="panel" id="pfChecklist" style="margin-top:16px"></div>
  <div class="panel" style="margin-top:16px"><h4 class="h4">How publishing works</h4><ol class="mini-steps"><li class="${m.status !== "draft" ? "done" : "now"}">You build and submit</li><li class="${["in_review", "approved", "published"].includes(m.status) ? "done" : m.status === "submitted" ? "now" : ""}">Editors verify your HBCU tie and details</li><li class="${m.status === "published" ? "done" : ""}">Your page goes live in the directory</li></ol></div></aside>
</div>`;
  let legacy = (leg || []).map(x => ({ ...x })), honors = (hon || []).map(x => ({ ...x }));
  const f = $("#pf");
  const drawLeg = () => { $("#legList").innerHTML = legacy.map((l, i) => `<div class="leg-row" data-i="${i}"><input class="field" data-k="year" value="${esc(l.year)}" placeholder="Year" style="width:84px"><input class="field" data-k="kind" value="${esc(l.kind)}" placeholder="Campus, Career, Founder…" style="width:150px"><input class="field" data-k="title" value="${esc(l.title)}" placeholder="Title"><input class="field" data-k="detail" value="${esc(l.detail)}" placeholder="One line about it" style="flex:2"><span class="leg-ctl"><button type="button" data-up title="Move up">↑</button><button type="button" data-del title="Remove">×</button></span></div>`).join("") || `<p class="empty-sm">No milestones yet.</p>`; };
  const drawHon = () => { $("#honList").innerHTML = honors.map((h, i) => `<div class="leg-row" data-i="${i}"><input class="field" data-k="title" value="${esc(h.title)}" placeholder="Award or recognition" style="flex:3"><input class="field" data-k="year" value="${esc(h.year)}" placeholder="Year" style="width:90px"><span class="leg-ctl"><button type="button" data-del title="Remove">×</button></span></div>`).join("") || `<p class="empty-sm">No honors yet.</p>`; };
  const bindList = (id, arr, draw) => $(id).addEventListener("input", e => { const r = e.target.closest(".leg-row"); arr()[r.dataset.i][e.target.dataset.k] = e.target.value; dirty(); }) || $(id).addEventListener("click", e => {
    const r = e.target.closest(".leg-row"); if (!r) return; const i = +r.dataset.i, a = arr();
    if (e.target.closest("[data-del]")) { a.splice(i, 1); draw(); dirty(); } if (e.target.closest("[data-up]") && i > 0) { [a[i - 1], a[i]] = [a[i], a[i - 1]]; draw(); dirty(); } });
  drawLeg(); drawHon(); bindList("#legList", () => legacy, drawLeg); bindList("#honList", () => honors, drawHon);
  $("#legAdd").onclick = () => { legacy.push({ kind: "", title: "", detail: "", year: "" }); drawLeg(); $("#legList .leg-row:last-child input:nth-child(3)").focus(); };
  $("#honAdd").onclick = () => { honors.push({ title: "", year: "" }); drawHon(); $("#honList .leg-row:last-child input").focus(); };
  const vals = () => { const fd = new FormData(f), d = Object.fromEntries(fd), list = v => (v || "").split(",").map(x => x.trim()).filter(Boolean); d.categories = fd.getAll("cats"); delete d.cats; const main = HA.catName(S.me.category); if (d.categories.includes(main)) d.categories = [main, ...d.categories.filter(x => x !== main)]; d.category = d.categories[0] || ""; d.other_schools = list(d.other_schools); d.interests = list(d.interests).slice(0, 12); d.open_to_connect = f.open_to_connect.checked; d.speaking = f.speaking.checked; d.mentor = f.mentor.checked; d.show_email = f.show_email.checked; d.state = (d.state || "").toUpperCase(); return d; };
  let more;
  const preview = () => {
    const d = { ...S.me, ...vals() }, c = completeness(d, { legacy: legacy.filter(l => l.title).length });
    $("#pfPrev").innerHTML = U().yCard(toPerson({ ...d, status: "published" }, { tone: [345, 42] }));
    more && more.refresh(d);
    $("#pfChecklist").innerHTML = `<h4 class="h4">${c.pct}% complete</h4><div class="pbar"><i style="width:${c.pct}%"></i></div>${c.miss.length ? `<ul class="todo">${c.miss.map(x => `<li>${x}</li>`).join("")}</ul>` : `<p class="note" style="color:var(--ok)">Everything the editors need is here.</p>`}`;
    $(".dash-ring")?.style.setProperty("--p", c.pct); const b = $(".dash-ring b"); if (b) b.textContent = c.pct + "%";
    $("#aboutN").textContent = (f.about.value || "").length;
  };
  more = HA.A.editor({ sb, me: S.me, uid: S.user.id, root: $("#pfMore"), dirty: () => dirty(), legacyCount: () => legacy.filter(l => l.title).length, media: med, features: fea });
  let t; const dirty = () => { $("#saveState").textContent = "Unsaved changes"; preview(); clearTimeout(t); t = setTimeout(() => save(), 1800); };
  f.addEventListener("input", dirty); f.addEventListener("change", dirty);
  async function save(status) {
    clearTimeout(t); $("#saveState").textContent = "Saving…";
    const d = Object.assign(vals(), more.fields()); if (status) { d.status = status; d.consent_publish = new Date().toISOString(); }
    if (d.city && d.state && (d.city !== S.me.city || d.state !== S.me.state || S.me.lat == null)) { const pt = await HA.F.geo.city(d.city, d.state).catch(() => null); d.lat = pt ? pt.lat : null; d.lng = pt ? pt.lng : null; }
    const { data, error } = await sb.from("profiles").update(d).eq("id", S.me.id).select().single();
    if (error) { $("#saveState").textContent = "Couldn’t save"; return fail(error, "Save failed"); }
    const clean = legacy.filter(l => l.title.trim()).map((l, i) => ({ profile_id: S.me.id, kind: l.kind, title: l.title, detail: l.detail, year: l.year, position: i }));
    const ch = honors.filter(h => h.title.trim()).map(h => ({ profile_id: S.me.id, title: h.title, year: h.year }));
    await sb.from("legacy_entries").delete().eq("profile_id", S.me.id); if (clean.length) await sb.from("legacy_entries").insert(clean);
    await sb.from("honors").delete().eq("profile_id", S.me.id); if (ch.length) await sb.from("honors").insert(ch);
    try { await more.save(S.me.id); } catch (er) { $("#saveState").textContent = "Couldn’t save photos or features"; return fail(er, "Save failed"); }
    S.me = { ...data, editor_note: S.me.editor_note, phone: S.me.phone }; $("#saveState").textContent = "All changes saved · " + new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    return true;
  }
  $("#pfSave").onclick = () => save().then(ok => ok && U().toast("Draft saved"));
  $("#pfSubmit").onclick = async () => {
    const c = completeness({ ...S.me, ...vals() }, { legacy: legacy.filter(l => l.title).length });
    if (c.pct < 70 && !confirm(`Your profile is ${c.pct}% complete. Missing: ${c.miss.join(", ")}.\n\nSubmit anyway?`)) return;
    if (await save("submitted")) { U().toast("Submitted. The editors will review your page."); U().route(); }
  };
  $("#pfPhoto").onchange = async e => {
    const file = e.target.files[0]; if (!file) return; if (file.size > 8e6) return U().toast("Please use a photo under 8 MB");
    $("#saveState").textContent = "Uploading photo…";
    const blob = await frameHeadshot(file); if (!blob) { e.target.value = ""; $("#saveState").textContent = "All changes saved"; return; }
    $("#saveState").textContent = "Uploading photo…";
    const path = `${S.user.id}/avatar-${Date.now()}.jpg`;
    const { error } = await sb.storage.from("photos").upload(path, blob, { contentType: "image/jpeg", upsert: true }); if (error) return fail(error, "Upload failed");
    const url = sb.storage.from("photos").getPublicUrl(path).data.publicUrl;
    const { data } = await sb.from("profiles").update({ photo_url: url }).eq("id", S.me.id).select().single(); S.me = data || { ...S.me, photo_url: url };
    $$(".photo-row .av, .dash-id .av").forEach(a => { a.querySelector("img")?.remove(); a.insertAdjacentHTML("beforeend", `<img src="${url}" alt="">`); });
    paintNav(); preview(); $("#saveState").textContent = "Photo updated";
  };
  preview();
}
/* Headshot framing: the member positions their photo so the whole head (with room above) sits inside the circle.
   Nothing is auto-cropped blindly; face rule: no half faces, no cut-off head tops. */
HA.frameHeadshot = file => frameHeadshot(file);
function frameHeadshot(file) {
  return new Promise(resolve => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onerror = () => { U().toast("That file isn’t a photo we can read"); resolve(null); };
    img.onload = () => {
      const S0 = Math.min(340, innerWidth - 96); let zoom = 1, x = 0, y = 0, base = Math.max(S0 / img.width, S0 / img.height);
      // start with the top-center of the photo in frame (headshots usually have the head in the upper third)
      const clamp = () => { const w = img.width * base * zoom, h = img.height * base * zoom; x = Math.min(0, Math.max(S0 - w, x)); y = Math.min(0, Math.max(S0 - h, y)); };
      x = (S0 - img.width * base) / 2; y = Math.min(0, -(img.height * base - S0) * 0.12); clamp();
      let done = false;
      const close = sheet(`<span class="kicker">Profile photo</span><h2 class="h3" style="margin:8px 0 6px">Frame your headshot</h2>
        <p class="note" style="margin-bottom:18px">Drag to position and use the slider to size it. Keep your whole head inside the circle, with a little space above your hair.</p>
        <div class="framer" id="fr" style="--s:${S0}px"><img src="${url}" alt="" draggable="false"><svg viewBox="0 0 100 100" aria-hidden="true"><defs><mask id="frm"><rect width="100" height="100" fill="#fff"/><circle cx="50" cy="50" r="48" fill="#000"/></mask></defs><rect width="100" height="100" fill="rgba(10,8,9,.62)" mask="url(#frm)"/><circle cx="50" cy="50" r="48" fill="none" stroke="#c9a35a" stroke-width=".6"/><path d="M50 12v6M50 82v6M12 50h6M82 50h6" stroke="rgba(233,207,149,.5)" stroke-width=".4"/></svg></div>
        <label class="fl" style="margin-top:16px">Size<input type="range" id="frz" min="1" max="3" step="0.01" value="1"></label>
        <div class="sheet-acts"><button class="btn btn-ghost" data-close>Cancel</button><span style="flex:1"></span><button class="btn btn-gold" id="frok">Use this photo</button></div>`, (d, cl) => {
        const fr = $("#fr", d), im = fr.querySelector("img");
        const draw = () => { clamp(); im.style.width = img.width * base * zoom + "px"; im.style.transform = `translate(${x}px,${y}px)`; };
        draw();
        let drag = null;
        fr.addEventListener("pointerdown", e => { drag = [e.clientX - x, e.clientY - y]; fr.setPointerCapture(e.pointerId); });
        fr.addEventListener("pointermove", e => { if (!drag) return; x = e.clientX - drag[0]; y = e.clientY - drag[1]; draw(); });
        fr.addEventListener("pointerup", () => drag = null);
        $("#frz", d).oninput = e => { const cx = S0 / 2 - x, cy = S0 / 2 - y, z0 = zoom; zoom = +e.target.value; x = S0 / 2 - cx * zoom / z0; y = S0 / 2 - cy * zoom / z0; draw(); };
        $("#frok", d).onclick = () => {
          const k = img.width * base * zoom / img.width, sx = -x / k, sy = -y / k, ss = S0 / k, out = Math.min(900, Math.round(ss));
          const c = document.createElement("canvas"); c.width = c.height = out;
          c.getContext("2d").drawImage(img, sx, sy, ss, ss, 0, 0, out, out);
          c.toBlob(b => { done = true; URL.revokeObjectURL(url); cl(); resolve(b); }, "image/jpeg", 0.9);
        };
      });
      const iv = setInterval(() => { if (!$("#sheet")) { clearInterval(iv); if (!done) resolve(null); } }, 300);
    };
    img.src = url;
  });
}

async function meActivity(box) {
  const { data: st } = await sb.rpc("my_stats");
  const { data: views } = await sb.from("profile_views").select("created_at,source").eq("profile_id", S.me.id).gte("created_at", new Date(Date.now() - 30 * 864e5).toISOString());
  const days = [...Array(30)].map((_, i) => { const d = new Date(Date.now() - (29 - i) * 864e5).toDateString(); return { d, v: (views || []).filter(x => x.source === "profile" && new Date(x.created_at).toDateString() === d).length, s: (views || []).filter(x => x.source === "search" && new Date(x.created_at).toDateString() === d).length }; });
  const max = Math.max(1, ...days.map(d => d.v + d.s));
  const s = st || {};
  box.innerHTML = `
<div class="kpis">${[["Profile views", s.views_7d, "last 7 days"], ["Search appearances", s.search_7d, "last 7 days"], ["Connections", s.connections, "accepted"], ["Waiting on you", (s.pending || 0) + (s.signatures || 0), "requests + signatures"]].map(([k, v, n]) => `<div class="kpi"><small>${k}</small><b>${v ?? 0}</b><span>${n}</span></div>`).join("")}</div>
<div class="panel"><div class="row-between"><h3 class="h3">Last 30 days</h3><span class="legend"><i class="lg-v"></i>Views <i class="lg-s"></i>Search appearances</span></div>
  <div class="bars">${days.map(d => `<div class="bar" title="${d.d}: ${d.v} views, ${d.s} searches"><i class="b-s" style="height:${d.s / max * 100}%"></i><i class="b-v" style="height:${d.v / max * 100}%"></i></div>`).join("")}</div>
  ${S.me.status !== "published" ? `<p class="note" style="margin-top:14px">Views and search appearances start counting the day your page is published.</p>` : ""}</div>
<div class="panel"><h3 class="h3">Grow your reach</h3><ul class="tips">${completeness(S.me).miss.map(m => `<li>Add your <b>${m.toLowerCase()}</b>. </li>`).join("")}<li>Share your page on LinkedIn with your Achiever Card.</li><li>Turn on mentoring to appear in the mentor filter.</li></ul></div>`;
}

function meMembership(box) {
  const m = S.me, F = HA.F, today = new Date().toISOString().slice(0, 10), on = m.membership_status === "active" && m.membership_expires >= today, st = F.D.settings.premium;
  box.innerHTML = `<div class="dash-grid"><div class="dash-main"><div class="panel plan-card is-on"><span class="kicker">Your membership</span><div class="row-between"><h3 class="h2" style="margin:6px 0">${on ? "Premium" : "Standard"}</h3><span class="pill pill-ok">Active</span></div><p>${on ? `Your Premium membership runs through ${fmt(m.membership_expires + "T12:00:00")}.` : "Standard membership is free. Your profile, directory listing, connections and messages are all included."}</p>${on && st.portal_url ? `<a class="btn btn-ghost btn-sm" style="margin-top:12px" href="${esc(st.portal_url)}" target="_blank" rel="noopener">Manage or cancel</a>` : ""}</div>
    ${on ? "" : `<div class="panel"><h3 class="h3">Premium, ${F.price()} a year</h3><ul class="ticks"><li>First in the searches you match, in fair rotation with other Premium members</li><li>A turn in the rotating features on the homepage, HBCU, city and profession pages</li><li>Stronger promotion for your business and services</li><li>A count of how often you were featured</li></ul><div style="margin-top:16px">${st.checkout_url ? `<button class="btn btn-gold" data-buy>Become a Premium member</button><p class="note" style="margin-top:8px">Renews yearly at ${F.price()} until you cancel.</p>` : `<button class="btn btn-gold" data-ask-form="premium">Tell me when Premium opens</button><p class="note" style="margin-top:8px">Online checkout is not open yet.</p>`}</div></div>`}</div>
    <aside class="dash-side"><div class="panel"><h4 class="h4">What Premium does not do</h4><p class="note">Premium is paid visibility. It is not an award, it does not affect Who's Who selection, and any recognition you have earned stays on your profile if Premium ends.</p></div></aside></div>`;
}

/* ======================================================================
   Talent Desk (staff)  #/desk/<tab>
   ====================================================================== */
const DESK_TABS = [["overview", "Overview"], ["pipeline", "Discovery pipeline"], ["review", "Review queue"], ["nominations", "Nominations"], ["people", "All profiles"], ["events", "Events"], ["team", "Team"], ["log", "Activity log"]];
const deskTabs = () => { const x = Object.entries(HA.deskMore), g = k => [k, HA.deskMore[k][0], HA.deskMore[k][2]]; const base = DESK_TABS.filter(t => !["events", "team", "log"].includes(t[0])); return [...base.slice(0, 2), g("selections"), ...base.slice(2), ...["inbox", "tour"].map(g), ["events", "Events"], ...["businesses", "institutions", "yearbook", "sponsors", "premium", "settings"].map(g), ["team", "Team", ["admin"]], ["log", "Activity log"]].filter(t => !t[2] || S.admin || t[2].some(r => S.roles.includes(r))); };
function vDesk(parts) {
  if (!S.staff) return [`<section class="phead"><div class="wrap"><span class="kicker">Talent Desk</span><h1 class="h2">Staff only.</h1><p class="lede">This area is for the HBCU Achievers selection team. If you should have access, ask an admin to add your email under Team.</p><a class="btn btn-gold" href="#/me" style="margin-top:20px">Go to my profile</a></div></section>`, () => {}];
  const TABS = deskTabs(), tab = TABS.some(t => t[0] === parts[1]) ? parts[1] : "overview";
  return [`
<section class="desk-head"><div class="wrap"><div class="row-between"><div><span class="kicker">Talent Desk · ${S.admin ? "Admin" : esc(S.roles[0])}</span><h1 class="h2">Selection &amp; publishing</h1></div><div style="display:flex;gap:10px"><button class="btn btn-ghost btn-sm" data-newcand>+ New candidate</button><a class="btn btn-gold btn-sm" href="#/desk/review">Review queue</a></div></div>
<nav class="dtabs wrapd">${TABS.map(([k, t]) => `<a href="#/desk/${k}" class="${k === tab ? "on" : ""}">${t}<em data-badge="${k}"></em></a>`).join("")}</nav></div></section>
<section class="dash-body"><div class="wrap" id="deskBody"><div class="skel"></div></div></section>`, () => {
    (({ overview: dOverview, pipeline: dPipeline, review: dReview, nominations: dNoms, people: dPeople, events: dEvents, team: dTeam, log: dLog })[tab] || HA.deskMore[tab][1])($("#deskBody"), parts);
    sb.rpc("desk_stats").then(({ data }) => { if (!data) return; const b = { review: data.review, nominations: data.nominations_new, inbox: (data.inquiries_new || 0) + (data.reports_open || 0), businesses: data.businesses_pending }; $$("[data-badge]").forEach(e => { const n = b[e.dataset.badge]; e.textContent = n ? n : ""; }); });
  }];
}
async function dOverview(box) {
  const [{ data: st }, { data: rv }, { data: nm }, { data: lg }] = await Promise.all([sb.rpc("desk_stats"),
    sb.from("profiles").select("id,full_name,headline,school,submitted_at,photo_url,status").in("status", ["submitted", "in_review"]).order("submitted_at").limit(5),
    sb.from("nominations").select("*").eq("status", "new").order("created_at", { ascending: false }).limit(5),
    sb.from("audit_log").select("*").order("created_at", { ascending: false }).limit(8)]);
  const s = st || {}, stg = s.stages || {};
  box.innerHTML = `
<div class="kpis kp-many">${[["Published profiles", s.published], ["Registered accounts", s.registered], ["Waiting for review", s.review], ["Premium members", s.premium], ["Renewing in 30 days", s.renewals], ["Candidates", s.candidates], ["Who's Who honorees", s.whos_who], ["Award recipients", s.honorees], ["New nominations", s.nominations_new], ["HBCUs represented", s.schools], ["Businesses", s.businesses], ["Sponsors", s.sponsors], ["Tour interest", s.tour_interest], ["Profile views, 30 days", s.views_30d], ["Connection requests", s.connections], ["Messages sent", s.messages]].map(([k, v]) => `<div class="kpi"><small>${k}</small><b>${v ?? 0}</b></div>`).join("")}</div>
<div class="panel"><div class="row-between"><h3 class="h3">Discovery funnel</h3><a class="linkish" href="#/desk/pipeline">Open pipeline →</a></div><div class="funnel">${STAGES.map(([k, t], i) => `<a href="#/desk/pipeline" class="fstep"><small>${i + 1}</small><b>${stg[k] || 0}</b><span>${t}</span></a>`).join("")}</div></div>
<div class="dash-grid2">
  <div class="panel"><div class="row-between"><h3 class="h3">Up for review</h3><a class="linkish" href="#/desk/review">All →</a></div>${(rv || []).map(p => `<a class="mini-row" href="#/desk/review/${p.id}">${photoEl(p, 40)}<div><b>${esc(p.full_name || "Unnamed")}</b><small>${esc(p.headline || p.school || "")}</small></div><span>${ago(p.submitted_at)}</span></a>`).join("") || '<p class="empty-sm">Queue is clear.</p>'}</div>
  <div class="panel"><div class="row-between"><h3 class="h3">New nominations</h3><a class="linkish" href="#/desk/nominations">All →</a></div>${(nm || []).map(n => `<a class="mini-row" href="#/desk/nominations"><div class="av" style="--s:40px;--h1:30;--h2:42">${esc(initials(n.nominee))}</div><div><b>${esc(n.nominee)}</b><small>${esc(n.award || n.school || "")}</small></div><span>${ago(n.created_at)}</span></a>`).join("") || '<p class="empty-sm">No new nominations.</p>'}</div>
</div>
<div class="panel"><h3 class="h3">Recent activity</h3>${logRows(lg)}</div>`;
}
const logRows = lg => (lg || []).map(l => `<div class="log-row"><span class="mono">${fmt(l.created_at)} ${new Date(l.created_at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span><b>${esc(l.action)}</b><span>${esc(l.target)}</span></div>`).join("") || '<p class="empty-sm">Nothing yet.</p>';

/* ----- pipeline (kanban) ----- */
async function dPipeline(box) {
  if (!box.dataset.p) { box.dataset.p = 1; box.innerHTML = '<div class="skel"></div>'; } else { const n = box.cloneNode(false); box.replaceWith(n); box = n; }
  const { data, error } = await sb.from("candidates").select("*").order("updated_at", { ascending: false });
  if (error) return fail(error);
  const q = sessionStorage.getItem("ha-pq") || "";
  const draw = () => {
    const term = $("#pq")?.value.toLowerCase() ?? q.toLowerCase();
    const list = data.filter(c => !term || [c.full_name, c.school, c.city, c.category, c.role_title].join(" ").toLowerCase().includes(term));
    $("#kanban").innerHTML = [...STAGES, ...ASIDE.filter(a => list.some(c => c.stage === a[0]))].map(([k, t], i) => { const cs = list.filter(c => c.stage === k); return `<div class="kcol" data-stage="${k}"><div class="khead">${i < STAGES.length ? `<small>${i + 1}</small>` : ""}<b>${t}</b><span>${cs.length}</span></div><div class="kdrop">${cs.map(c => `<article class="kcard" draggable="true" data-id="${c.id}"><b>${esc(c.full_name)}</b><small>${esc(c.role_title || "")}</small><div class="kmeta">${c.school ? `<span>${esc(shortSchool(c.school))}</span>` : ""}${c.city ? `<span>${esc(c.city)}${c.state ? ", " + esc(c.state) : ""}</span>` : ""}</div>${c.category ? `<em>${esc(c.category)}</em>` : ""}</article>`).join("")}</div></div>`; }).join("");
  };
  box.innerHTML = `<div class="row-between" style="margin-bottom:18px"><input class="field" id="pq" placeholder="Filter candidates by name, school, city, category" value="${esc(q)}" style="max-width:440px"><p class="note">Drag a card to move it through the process. Click to open.</p></div><div class="kanban" id="kanban"></div>`;
  draw(); $("#pq").oninput = e => { sessionStorage.setItem("ha-pq", e.target.value); draw(); };
  let drag;
  box.addEventListener("dragstart", e => { const c = e.target.closest(".kcard"); if (c) { drag = c.dataset.id; c.classList.add("drag"); } });
  box.addEventListener("dragend", e => e.target.closest(".kcard")?.classList.remove("drag"));
  box.addEventListener("dragover", e => { const col = e.target.closest(".kcol"); if (col) { e.preventDefault(); $$(".kcol").forEach(k => k.classList.toggle("over", k === col)); } });
  box.addEventListener("drop", async e => { const col = e.target.closest(".kcol"); $$(".kcol").forEach(k => k.classList.remove("over")); if (!col || !drag) return; e.preventDefault();
    const c = data.find(x => x.id === drag); if (c.stage === col.dataset.stage) return; if (stageAt(col.dataset.stage) >= 3 && !c.sources && !c.verified_facts && c.origin !== "registration") return U().toast("Add a source or a confirmed fact first"); const from = c.stage; c.stage = col.dataset.stage; draw();
    const { error } = await sb.from("candidates").update({ stage: c.stage }).eq("id", c.id); if (error) { c.stage = from; draw(); return fail(error); }
    log("Moved candidate", c.full_name, { from, to: c.stage }); });
  box.addEventListener("click", e => { const c = e.target.closest(".kcard"); if (c) candidateSheet(data.find(x => x.id === c.dataset.id), () => dPipeline(box)); });
}
const shortSchool = s => s.replace(/ University| College|& Mechanical|Agricultural and Technical State/g, m => m === " University" ? " U." : m === " College" ? "" : "").replace(/\s+/g, " ").trim();

function sheet(html, onBind) {
  $("#sheet")?.remove();
  const d = document.createElement("div"); d.id = "sheet"; d.className = "sheet"; d.innerHTML = `<div class="sheet-bg" data-close></div><div class="sheet-panel" role="dialog" aria-modal="true"><button class="sheet-x" data-close aria-label="Close">×</button>${html}</div>`;
  document.body.appendChild(d); requestAnimationFrame(() => d.classList.add("open"));
  const close = () => { d.classList.remove("open"); setTimeout(() => d.remove(), 250); removeEventListener("keydown", k); };
  const k = e => e.key === "Escape" && close(); addEventListener("keydown", k);
  d.addEventListener("click", e => e.target.closest("[data-close]") && close());
  onBind && onBind(d, close); return close;
}
function candidateSheet(c, after) {
  const isNew = !c; c = c || { stage: "identified", recognition: "whos_who" };
  const opt = (list, v) => list.map(o => `<option${o === v ? " selected" : ""}>${esc(o)}</option>`).join("");
  sheet(`<span class="kicker">${isNew ? "New candidate" : "Candidate"}</span><h2 class="h2" style="margin:6px 0 18px">${isNew ? "Add someone to research" : esc(c.full_name)}</h2>
  ${isNew ? "" : `<div class="stage-track">${STAGES.map(([k, t], i) => `<button type="button" data-stage="${k}" class="${k === c.stage ? "on" : stageAt(c.stage) > i ? "done" : ""}"><small>${i + 1}</small>${t}</button>`).join("")}${ASIDE.map(([k, t]) => `<button type="button" data-stage="${k}" class="${k === c.stage ? "on" : ""}">${t}</button>`).join("")}</div>`}
  <form id="cf" class="fgrid2">
    <label class="fl full">Full name<input class="field" name="full_name" value="${esc(c.full_name)}" required></label>
    <label class="fl full">Current role<input class="field" name="role_title" value="${esc(c.role_title)}" placeholder="Title, Organization"></label>
    <label class="fl">HBCU<select class="field" name="school"><option value="">Unknown</option>${opt(HA.schools.map(s => s.name), c.school)}</select></label>
    <label class="fl">Category<select class="field" name="category"><option value="">Choose</option>${opt(HA.categories, c.category)}</select></label>
    <label class="fl">City<input class="field" name="city" value="${esc(c.city)}"></label>
    <label class="fl">State<input class="field" name="state" value="${esc(c.state)}" maxlength="2"></label>
    <label class="fl">Career level<select class="field" name="career_level"><option value="">Choose</option>${opt(HA.levels, c.career_level)}</select></label>
    <label class="fl">Email (for the invite)<input class="field" type="email" name="email" value="${esc(c.email)}"></label>
    <label class="fl">Attendance<select class="field" name="attendance">${opt(["", "Graduated", "Attended", "Current student"], c.attendance)}</select></label>
    <label class="fl">Class year<input class="field" name="class_year" value="${esc(c.class_year)}" maxlength="4"></label>
    <label class="fl">Employer<input class="field" name="employer" value="${esc(c.employer)}"></label>
    <label class="fl">Considered for<select class="field" name="recognition">${[["whos_who", "Who's Who"], ["award", "Achiever Award"], ["both", "Both"]].map(([a, b]) => `<option value="${a}"${c.recognition === a ? " selected" : ""}>${b}</option>`).join("")}</select></label>
    <label class="fl">Researched on<input class="field" type="date" name="researched_on" value="${esc(c.researched_on)}"></label>
    <label class="fl">Follow up on<input class="field" type="date" name="follow_up" value="${esc(c.follow_up)}"></label>
    <label class="fl full">Accomplishments<textarea class="field" name="accomplishments" rows="4">${esc(c.accomplishments)}</textarea></label>
    <label class="fl full">Confirmed facts<textarea class="field" name="verified_facts" rows="3">${esc(c.verified_facts)}</textarea></label>
    <label class="fl full">Not confirmed yet<textarea class="field" name="unconfirmed" rows="2">${esc(c.unconfirmed)}</textarea></label>
    <label class="fl full">Links<textarea class="field" name="links" rows="2">${esc(c.links)}</textarea></label>
    <label class="fl full">Their response<input class="field" name="response" value="${esc(c.response)}"></label>
    <label class="fl full">Sources <small class="note">alumni magazines, press releases, LinkedIn, award lists… one per line</small><textarea class="field" name="sources" rows="3">${esc(c.sources)}</textarea></label>
    <label class="fl full">Research notes<textarea class="field" name="notes" rows="4">${esc(c.notes)}</textarea></label>
  </form>${isNew ? "" : '<div id="cCom"></div>'}
  <div class="sheet-acts">${isNew ? "" : `<button class="btn btn-ghost btn-sm" id="cInvite">${c.invited_at ? "Invite again" : "Send invitation"}</button><button class="btn btn-ghost btn-sm" id="cProfile">${c.profile_id ? "Open draft profile" : "Create draft profile"}</button>`}<span style="flex:1"></span>${!isNew && S.admin ? '<button class="linkish danger" id="cDel">Delete</button>' : ""}<button class="btn btn-gold" id="cSave">${isNew ? "Add to pipeline" : "Save"}</button></div>
  ${c.invited_at ? `<p class="note" style="margin-top:10px">Invited ${fmt(c.invited_at)}</p>` : ""}`, (d, close) => {
    let stage = c.stage;
    $$(".stage-track button", d).forEach(b => b.onclick = () => { stage = b.dataset.stage; $$(".stage-track button", d).forEach(x => x.classList.toggle("on", x === b)); });
    const vals = () => { const v = Object.fromEntries(new FormData($("#cf", d))); v.stage = stage; v.state = v.state.toUpperCase(); v.researched_on = v.researched_on || null; v.follow_up = v.follow_up || null; v.institution = (HA.schools.find(s => s.name === v.school) || {}).slug || null; return v; };
    if (!isNew) HA.deskTools.committee(c, $("#cCom", d), close, after);
    const ready = v => { if (stageAt(v.stage) >= 3 && !v.sources.trim() && !v.verified_facts.trim() && c.origin !== "registration") { U().toast("Add a source or a confirmed fact before marking someone verified"); return false; } return true; };
    $("#cSave", d).onclick = async () => { const v = vals(); if (!v.full_name) return U().toast("Name is required"); if (!ready(v)) return;
      const q = isNew ? sb.from("candidates").insert(v).select().single() : sb.from("candidates").update(v).eq("id", c.id).select().single();
      const { data, error } = await q; if (error) return fail(error); log(isNew ? "Added candidate" : "Updated candidate", v.full_name, { stage }); Object.assign(c, data); close(); after && after(); U().toast("Saved"); };
    $("#cDel", d) && ($("#cDel", d).onclick = async () => { if (!confirm(`Delete ${c.full_name} from the pipeline?`)) return; await sb.from("candidates").delete().eq("id", c.id); log("Deleted candidate", c.full_name); close(); after && after(); });
    $("#cInvite", d) && ($("#cInvite", d).onclick = async () => { const v = vals(); if (!v.email) return U().toast("Add an email first"); if (!ready(v)) return; if (stageAt(v.stage) < stageAt("approved")) return U().toast("Move them to Approved for Invitation first");
      const link = location.origin + location.pathname + "#/login";
      const { data: chosen } = await sb.from("whos_who_selections").select("status").eq("candidate_id", c.id).maybeSingle(), pick = chosen && ["selected", "accepted"].includes(chosen.status);
      const body = pick ? `Dear ${v.full_name},\n\nCongratulations. The selection committee has chosen you for the 2027 Who's Who of HBCU Achievers, the Founding 1,000.\n\nTo accept, create your account with this email address, then open the Yearbook tab:\n${link}\n\nThere is no cost to accept.\n\nWith respect,\nHBCU Achievers Selection Committee` : `Dear ${v.full_name},\n\nHBCU Achievers is a national network for graduates and attendees of Historically Black Colleges and Universities. We would like to invite you to join and to be considered for the 2027 Who's Who of HBCU Achievers.\n\nCreate your free profile with this email address:\n${link}\n\nAn invitation is not a selection. The committee reviews every candidate, and there is no cost to be considered.\n\nWith respect,\nHBCU Achievers`;
      location.href = `mailto:${encodeURIComponent(v.email)}?subject=${encodeURIComponent(pick ? "Your selection for the Founding 1,000" : "An invitation from HBCU Achievers")}&body=${encodeURIComponent(body)}`;
      await sb.from("candidates").update({ ...v, stage: stageAt(v.stage) < stageAt("invited") ? "invited" : v.stage, invited_at: new Date().toISOString() }).eq("id", c.id); log("Invited", v.full_name); after && after(); });
    $("#cProfile", d) && ($("#cProfile", d).onclick = async () => { if (c.profile_id) { close(); location.hash = "#/desk/review/" + c.profile_id; return; } const v = vals();
      const pid = await HA.deskTools.draftProfile({ ...c, ...v }); if (!pid) return; log("Created draft profile", v.full_name); close(); location.hash = "#/desk/review/" + pid; });
  });
}
document.addEventListener("click", e => { if (e.target.closest("[data-newcand]")) candidateSheet(null, () => location.hash.startsWith("#/desk/pipeline") ? U().route() : (location.hash = "#/desk/pipeline")); });

/* ----- review queue + profile editor ----- */
async function dReview(box, parts) {
  if (parts[2]) return reviewOne(box, parts[2]);
  const { data } = await sb.from("profiles").select("id,full_name,headline,school,city,state,photo_url,status,submitted_at,updated_at,user_id,is_honoree").in("status", ["submitted", "in_review", "changes_requested", "approved", "draft"]).order("submitted_at", { ascending: true, nullsFirst: false });
  const grp = (t, list, hint) => `<div class="panel"><div class="row-between"><h3 class="h3">${t} <span class="count-pill">${list.length}</span></h3><small class="note">${hint}</small></div>${list.map(p => `<a class="rv-row" href="#/desk/review/${p.id}">${photoEl(p, 46)}<div><b>${esc(p.full_name || "Unnamed")}</b><small>${esc([p.headline, p.school].filter(Boolean).join(" · "))}</small></div><span>${pill(p.status)}</span><span class="note">${p.user_id ? "Member account" : "Staff-built"}</span><span class="note">${ago(p.submitted_at || p.updated_at)} ago</span></a>`).join("") || '<p class="empty-sm">Nothing here.</p>'}</div>`;
  const d = data || [];
  box.innerHTML = grp("Waiting for review", d.filter(p => ["submitted", "in_review"].includes(p.status)), "Oldest first") + grp("Approved, not yet live", d.filter(p => p.status === "approved"), "Ready to publish") + grp("Sent back to the member", d.filter(p => p.status === "changes_requested"), "") + grp("Drafts", d.filter(p => p.status === "draft"), "Members still building, and staff-built pages");
}
async function reviewOne(box, id) {
  const { data: pv } = await sb.from("profile_private").select("email,phone,editor_note").eq("profile_id", id).maybeSingle();
  const [{ data: p, error }, { data: leg }, { data: hon }] = await Promise.all([sb.from("profiles").select("*").eq("id", id).single(), sb.from("legacy_entries").select("*").eq("profile_id", id).order("position"), sb.from("honors").select("*").eq("profile_id", id)]);
  if (error) { box.innerHTML = `<p class="empty-sm">Profile not found.</p>`; return; }
  p.email = pv?.email || ""; p.editor_note = pv?.editor_note || "";
  if (p.status === "submitted") { await sb.from("profiles").update({ status: "in_review" }).eq("id", id); p.status = "in_review"; }
  const c = completeness(p, { legacy: (leg || []).length });
  const person = toPerson(p, { tone: [345, 42] }); person.legacy = (leg || []).map(e => [e.kind, e.title, e.detail]); person.honors = (hon || []).map(h => h.title);
  const opt = (list, v) => list.map(o => `<option${o === v ? " selected" : ""}>${esc(o)}</option>`).join("");
  box.innerHTML = `<a class="linkish" href="#/desk/review">← Review queue</a>
<div class="dash-grid" style="margin-top:14px">
  <div class="dash-main">
    <div class="panel"><div class="row-between"><div style="display:flex;gap:16px;align-items:center">${photoEl(p, 72)}<div><h2 class="h3">${esc(p.full_name)}</h2><small class="note">${esc(p.email || "no email")} · ${p.user_id ? "member account" : "no account yet"} · updated ${ago(p.updated_at)} ago</small></div></div>${pill(p.status)}</div></div>
    <div class="panel"><h3 class="h3">Verification checklist</h3><div class="checks">${["HBCU attendance confirmed (alumni office, yearbook, LinkedIn, press)", "Current role and organization confirmed", "Photo is the person and appropriate", "About text is accurate and free of claims we can’t source", "No conflicts with awards independence"].map((t, i) => `<label class="toggle fl full">${t}<input type="checkbox" class="vchk" data-i="${i}"><i></i></label>`).join("")}</div>
      ${c.miss.length ? `<p class="note" style="margin-top:10px">Missing: ${c.miss.join(", ")}</p>` : ""}</div>
    <form class="panel" id="rf"><h3 class="h3">Edit before publishing</h3><div class="fgrid2">
      <label class="fl full">Full name<input class="field" name="full_name" value="${esc(p.full_name)}"></label>
      <label class="fl full">Headline<input class="field" name="headline" value="${esc(p.headline)}"></label>
      <label class="fl">HBCU<select class="field" name="school"><option value="">Choose</option>${opt(HA.schools.map(s => s.name), p.school)}</select></label>
      <label class="fl">Class year<input class="field" name="class_year" value="${esc(p.class_year)}"></label>
      <label class="fl">Category<select class="field" name="category"><option value="">Choose</option>${opt(HA.categories, HA.catName(p.category))}</select></label>
      <label class="fl">Career level<select class="field" name="career_level"><option value="">Choose</option>${opt(HA.levels, p.career_level)}</select></label>
      <label class="fl">City<input class="field" name="city" value="${esc(p.city)}"></label><label class="fl">State<input class="field" name="state" value="${esc(p.state)}" maxlength="2"></label>
      <label class="fl">Email<input class="field" name="email" value="${esc(p.email)}"></label><label class="fl">Page address<input class="field" name="slug" value="${esc(p.slug)}"></label>
      <label class="fl full">About<textarea class="field" name="about" rows="5">${esc(p.about)}</textarea></label>
      <label class="fl full">Professional accomplishments<textarea class="field" name="accomplishments" rows="4">${esc(p.accomplishments)}</textarea></label>
      <label class="fl">Membership<select class="field" name="membership_status">${[["none", "Standard"], ["comped", "Standard, honoree"], ["active", "Premium"], ["expired", "Premium ended"]].map(([a, b]) => `<option value="${a}"${p.membership_status === a ? " selected" : ""}>${b}</option>`).join("")}</select></label>
      <label class="fl">Renews<input class="field" type="date" name="membership_expires" value="${p.membership_expires || ""}"></label>
      <label class="toggle fl">Verified seal<input type="checkbox" name="verified"${p.verified ? " checked" : ""}><i></i></label>
    </div><div style="margin-top:14px"><button type="button" class="btn btn-ghost btn-sm" id="rSave">Save edits</button></div></form>
    <div class="panel" id="rAw"></div>
    <div class="panel"><h3 class="h3">Decision</h3><label class="fl full">Note to the member <small class="note">shown on their dashboard if you send it back</small><textarea class="field" id="rNote" rows="3">${esc(p.editor_note)}</textarea></label>
      <div class="sheet-acts"><button class="btn btn-ghost" data-dec="changes_requested">Send back with note</button><button class="btn btn-ghost" data-dec="rejected">Decline</button><span style="flex:1"></span><button class="btn btn-ghost" data-dec="approved">Approve</button><button class="btn btn-gold" data-dec="published">Approve &amp; publish</button></div>
      ${p.status === "published" ? `<p class="note" style="margin-top:10px">Live at <a href="#/p/${esc(p.slug)}">/p/${esc(p.slug)}</a> since ${fmt(p.published_at)}. <button class="linkish danger" data-dec="draft">Unpublish</button></p>` : ""}</div>
  </div>
  <aside class="dash-side"><div class="mono" style="color:var(--gold);margin-bottom:12px">How it will look</div>${U().yCard(person)}
  ${(leg || []).length ? `<div class="panel" style="margin-top:16px"><h4 class="h4">Legacy Line</h4>${leg.map(e => `<div class="mini-leg"><small>${esc(e.year || e.kind)}</small><b>${esc(e.title)}</b><span>${esc(e.detail)}</span></div>`).join("")}</div>` : ""}</aside>
</div>`;
  const vals = () => { const f = $("#rf"), d = Object.fromEntries(new FormData(f)); d.verified = f.verified.checked; d.membership_expires = d.membership_expires || null; d.state = (d.state || "").toUpperCase(); d.slug = slugify(d.slug || d.full_name); return d; };
  HA.deskTools.awards(id, $("#rAw"));
  const save = async extra => { const d = { ...vals(), ...extra }, priv = { profile_id: id, email: (d.email || "").trim().toLowerCase() || null }; if ("editor_note" in d) priv.editor_note = d.editor_note; delete d.email; delete d.editor_note; if (d.category && d.category !== HA.catName(p.category)) d.categories = [d.category, ...(p.categories || []).filter(x => x !== d.category)];
    if (d.membership_status === "active" && !d.membership_expires) { U().toast("Add the Premium renewal date"); return false; }
    if (HA.deskTools.can("editor", "membership")) { const r = await sb.from("profile_private").upsert(priv); if (r.error) return fail(r.error); } const { error } = await sb.from("profiles").update(d).eq("id", id); if (error) return fail(error); return true; };
  $("#rSave").onclick = async () => { if (await save()) { log("Edited profile", p.full_name); U().toast("Saved"); } };
  box.querySelectorAll("[data-dec]").forEach(b => b.onclick = async () => {
    const st = b.dataset.dec, note = $("#rNote").value.trim();
    if (st === "changes_requested" && !note) return U().toast("Add a note so they know what to change");
    if (st === "published" && $$(".vchk:checked").length < 3 && !confirm("Fewer than 3 verification checks are ticked. Publish anyway?")) return;
    const extra = { status: st, editor_note: st === "changes_requested" || st === "rejected" ? note : "" }; if (st === "published") extra.verified = true;
    if (await save(extra)) { log({ published: "Published", approved: "Approved", changes_requested: "Sent back", rejected: "Declined", draft: "Unpublished" }[st], p.full_name, { note });
      const cand = await sb.from("candidates").select("id").eq("profile_id", id).maybeSingle(); if (cand.data && st === "published") await sb.from("candidates").update({ stage: "profile_approved" }).eq("id", cand.data.id);
      U().toast({ published: "Published", approved: "Approved", changes_requested: "Sent back to the member", rejected: "Declined", draft: "Unpublished" }[st]);
      if (st === "published") await loadPublished().catch(() => {}); location.hash = "#/desk/review"; }
  });
}

/* ----- nominations ----- */
async function dNoms(box) {
  const { data } = await sb.from("nominations").select("*").order("created_at", { ascending: false });
  box.innerHTML = `<div class="panel"><h3 class="h3">Nominations</h3><p class="note" style="margin-bottom:14px">Submitted from the public Nominate page. Convert one to start research in the pipeline.</p>${(data || []).map(n => `<div class="nom"><div><b>${esc(n.nominee)}</b> <span class="pill pill-${n.status === "new" ? "gold" : "mute"}">${n.status}</span><small>${esc([n.program === "whos_who" ? "Who's Who" : n.program === "both" ? "Who's Who and award" : "", n.award, n.school, n.nominee_role, n.nominee_city, n.relationship && "Relationship: " + n.relationship].filter(Boolean).join(" · "))}</small>${n.links ? `<small>${esc(n.links)}</small>` : ""}${n.why ? `<p>${esc(n.why)}</p>` : ""}<small class="note">From ${esc(n.nominator_name || "anonymous")}${n.nominator_email ? ` &lt;${esc(n.nominator_email)}&gt;` : ""} · ${fmt(n.created_at)}</small></div><div class="req-act">${n.status === "new" ? `<button class="btn btn-gold btn-sm" data-conv="${n.id}">Start research</button><button class="btn btn-ghost btn-sm" data-decl="${n.id}">Decline</button>` : n.candidate_id ? `<a class="linkish" href="#/desk/pipeline">In pipeline</a>` : ""}</div></div>`).join("") || '<p class="empty-sm">No nominations yet. Share the <a href="#/nominate">Nominate</a> page.</p>'}</div>`;
  box.onclick = async e => {
    const cv = e.target.closest("[data-conv]"), dc = e.target.closest("[data-decl]");
    if (dc) { await sb.from("nominations").update({ status: "declined" }).eq("id", dc.dataset.decl); log("Declined nomination", ""); return dNoms(box); }
    if (!cv) return; const n = data.find(x => x.id === cv.dataset.conv);
    const { data: c, error } = await sb.from("candidates").insert({ full_name: n.nominee, role_title: n.nominee_role, school: HA.schools.some(s => s.name === n.school) ? n.school : "", sources: `Nomination by ${n.nominator_name || "anonymous"} (${n.nominator_email || "no email"})`, notes: [n.award && "Award: " + n.award, n.why].filter(Boolean).join("\n\n"), stage: "research", origin: "nomination", institution: (HA.schools.find(s => s.name === n.school) || {}).slug || null, email: n.nominee_email || "", city: n.nominee_city || "", links: n.links || "", recognition: n.program || "award" }).select().single();
    if (error) return fail(error); await sb.from("nominations").update({ status: "converted", candidate_id: c.id }).eq("id", n.id); log("Converted nomination", n.nominee); U().toast(`${n.nominee} is in the pipeline under Research Pending`); dNoms(box);
  };
}

/* ----- all profiles ----- */
async function dPeople(box) {
  const { data } = await sb.from("profiles").select("id,full_name,headline,school,city,state,status,membership_status,membership_expires,is_honoree,honoree_year,user_id,photo_url,slug,updated_at").order("updated_at", { ascending: false });
  const all = data || [];
  box.innerHTML = `<div class="row-between" style="margin-bottom:16px;gap:12px;flex-wrap:wrap"><input class="field" id="pp" placeholder="Search profiles" style="max-width:360px"><div class="seg" id="ppf">${[["all", "All"], ["published", "Live"], ["review", "In review"], ["member", "Premium"], ["honoree", "Award recipients"], ["unclaimed", "Unclaimed"]].map(([k, t], i) => `<button data-f="${k}" class="${i ? "" : "on"}">${t}</button>`).join("")}</div><button class="btn btn-ghost btn-sm" id="ppCsv">Export CSV</button></div><div class="panel tbl-wrap"><table class="tbl"><thead><tr><th>Name</th><th>HBCU</th><th>Location</th><th>Status</th><th>Membership</th><th>Account</th><th></th></tr></thead><tbody id="ppb"></tbody></table></div>`;
  let f = "all";
  const rows = () => { const q = $("#pp").value.toLowerCase(); return all.filter(p => (!q || [p.full_name, p.school, p.city, p.headline].join(" ").toLowerCase().includes(q)) && (f === "all" || (f === "published" && p.status === "published") || (f === "review" && ["submitted", "in_review"].includes(p.status)) || (f === "member" && p.membership_status === "active") || (f === "honoree" && p.is_honoree) || (f === "unclaimed" && !p.user_id))); };
  const draw = () => $("#ppb").innerHTML = rows().map(p => `<tr><td><a href="#/desk/review/${p.id}" class="tbl-name">${photoEl(p, 34)}<span><b>${esc(p.full_name || "Unnamed")}</b><small>${esc(p.headline)}</small></span></a></td><td>${esc(shortSchool(p.school || ""))}</td><td>${esc([p.city, p.state].filter(Boolean).join(", "))}</td><td>${pill(p.status)}${p.is_honoree ? ` <span class="pill pill-gold">${p.honoree_year || ""} Award</span>` : ""}</td><td>${esc(memberLabel(p))}</td><td>${p.user_id ? "Claimed" : '<span class="note">Unclaimed</span>'}</td><td>${p.status === "published" ? `<a class="linkish" href="#/p/${esc(p.slug)}">View</a>` : ""}</td></tr>`).join("") || `<tr><td colspan="7" class="empty-sm">No matches.</td></tr>`;
  draw(); $("#pp").oninput = draw;
  $("#ppf").onclick = e => { const b = e.target.closest("button"); if (!b) return; f = b.dataset.f; $$("#ppf button").forEach(x => x.classList.toggle("on", x === b)); draw(); };
  $("#ppCsv").onclick = () => { const cols = ["full_name", "headline", "school", "city", "state", "status", "membership_status", "membership_expires", "is_honoree", "honoree_year", "slug"]; const csv = [cols.join(","), ...rows().map(r => cols.map(c => `"${String(r[c] ?? "").replace(/"/g, '""')}"`).join(","))].join("\n"); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "hbcu-achievers-profiles.csv"; a.click(); };
}

/* ----- events ----- */
async function dEvents(box) {
  const { data } = await sb.from("events").select("*").order("starts_at", { ascending: true, nullsFirst: false });
  box.innerHTML = `<div class="dash-grid"><div class="dash-main"><div class="panel"><h3 class="h3">Events</h3>${(data || []).map(e => `<div class="nom"><div><b>${esc(e.title)}</b> <span class="pill pill-${e.published ? "ok" : "mute"}">${e.published ? "Live" : "Hidden"}</span><small>${esc([e.kind, e.city, e.starts_at ? fmt(e.starts_at) : "Date TBA"].filter(Boolean).join(" · "))}</small>${e.details ? `<p>${esc(e.details)}</p>` : ""}</div><div class="req-act"><button class="btn btn-ghost btn-sm" data-tog="${e.id}" data-v="${e.published}">${e.published ? "Hide" : "Publish"}</button><button class="linkish danger" data-del="${e.id}">Delete</button></div></div>`).join("") || '<p class="empty-sm">No events yet.</p>'}</div></div>
  <aside class="dash-side"><form class="panel" id="evf"><h4 class="h4">Add an event</h4><label class="fl">Title<input class="field" name="title" required></label><label class="fl">City<input class="field" name="city"></label><label class="fl">Type<select class="field" name="kind"><option>Achiever Awards</option><option>HBCU Achievers Connect</option><option>Yearbook portraits</option><option>Mentorship session</option><option>Webinar</option></select></label><label class="fl">Date &amp; time<input class="field" type="datetime-local" name="starts_at"></label><label class="fl">Details<textarea class="field" name="details" rows="3"></textarea></label><button class="btn btn-gold" style="width:100%;justify-content:center">Add event</button></form></aside></div>`;
  $("#evf").onsubmit = async e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.starts_at = d.starts_at ? new Date(d.starts_at).toISOString() : null; const { error } = await sb.from("events").insert(d); if (error) return fail(error); log("Added event", d.title); dEvents(box); };
  box.onclick = async e => { const t = e.target.closest("[data-tog]"), d = e.target.closest("[data-del]");
    if (t) { await sb.from("events").update({ published: t.dataset.v !== "true" }).eq("id", t.dataset.tog); dEvents(box); }
    if (d && confirm("Delete this event?")) { await sb.from("events").delete().eq("id", d.dataset.del); dEvents(box); } };
}

/* ----- team ----- */
async function dTeam(box) {
  const { data } = await sb.rpc("team");
  box.innerHTML = `<div class="dash-grid"><div class="dash-main"><div class="panel"><h3 class="h3">Team</h3><table class="tbl"><thead><tr><th>Email</th><th>Role</th><th>Signed up</th></tr></thead><tbody>${(data || []).map(t => `<tr><td>${esc(t.email)}</td><td><span class="pill pill-gold">${t.role}</span></td><td>${t.joined ? "Yes" : '<span class="note">Not yet. Access starts when they create an account with this email.</span>'}</td></tr>`).join("")}</tbody></table></div></div>
  <aside class="dash-side"><form class="panel" id="tf"><h4 class="h4">Add a teammate</h4><label class="fl">Email<input class="field" type="email" name="email" required></label><label class="fl">Role<select class="field" name="role"><option value="researcher">Researcher · pipeline + nominations</option><option value="editor">Editor · plus review and publishing</option><option value="committee">Committee · scores candidates</option><option value="events">Events · tour and events</option><option value="membership">Membership · Premium members</option><option value="admin">Admin · everything, including official selections</option></select></label><button class="btn btn-gold" style="width:100%;justify-content:center">Grant access</button></form></aside></div>`;
  $("#tf").onsubmit = async e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const { data: r, error } = await sb.rpc("grant_role", { target_email: d.email, r: d.role }); if (error) return fail(error); log("Granted role", d.email, { role: d.role }); U().toast(r === "granted" ? "Access granted" : "Saved. Access starts when they sign up."); dTeam(box); };
}
async function dLog(box) { const { data } = await sb.from("audit_log").select("*").order("created_at", { ascending: false }).limit(200); box.innerHTML = `<div class="panel"><h3 class="h3">Activity log</h3><p class="note" style="margin-bottom:12px">Every approval, publish and pipeline move, so the awards’ independence can always be shown.</p>${logRows(data)}</div>`; }

/* ======================================================================
   Routes + public-page actions
   ====================================================================== */
HA.ext = Object.assign(HA.ext || {}, { login: () => S.user ? (location.hash = S.staff ? "#/desk" : "#/me", ["", () => {}]) : vLogin(), me: need("#/me", vMe), desk: need("#/desk", vDesk) });

const requireMember = (what) => { if (S.user) return true; sessionStorage.setItem("ha-after", location.hash); U().toast(`Sign in to ${what}`); setTimeout(() => location.hash = "#/login", 700); return false; };
const request = async (slug, kind, btn, message = "") => {
  const p = U().bySlug[slug]; if (!p?.id) return U().toast("This page isn’t taking requests yet");
  if (!requireMember(kind === "mentorship" ? "request mentorship" : "connect")) return;
  if (!S.me) return; if (p.id === S.me.id) return U().toast("That’s you!");
  const { error } = await sb.from("connections").insert({ requester: S.me.id, addressee: p.id, kind, message });
  if (error && error.code !== "23505") return fail(error); btn && (btn.classList.add("on"), btn.textContent = kind === "mentorship" ? "Requested" : "Pending");
  U().toast(error ? "Already sent" : kind === "mentorship" ? `Mentorship request sent to ${p.name.split(" ")[0]}` : `Request sent to ${p.name.split(" ")[0]}`);
};
HA.back = { sb, S, sheet, photoEl, fmt, ago, pill, log, fail, initials, slugify, toPerson, loadPublished, loadMe, request, requireMember, logRows, STAGES };
HA.ui = HA.ui || {}; HA.ui.sheet = sheet;
HA.act = {
  connect: (slug, btn) => request(slug, "connect", btn),
  gate: el => { const kind = el.dataset.gate, slug = el.dataset.slug;
    if (kind === "mentor" || kind === "message") { if (!requireMember(kind === "mentor" ? "request mentorship" : "send a message")) return;
      const p = U().bySlug[slug]; sheet(`<span class="kicker">${kind === "mentor" ? "Mentorship request" : "Message"}</span><h2 class="h3" style="margin:8px 0 14px">To ${esc(p.name)}</h2><textarea class="field" id="gm" rows="5" maxlength="600" placeholder="${kind === "mentor" ? "Introduce yourself and what you’d like guidance on." : "Say hello."}"></textarea><div class="sheet-acts"><span style="flex:1"></span><button class="btn btn-gold" id="gs">Send</button></div>`, (d, close) => { $("#gs", d).onclick = () => { request(slug, kind === "mentor" ? "mentorship" : "message", null, $("#gm", d).value.trim()); close(); }; });
      return; }
    if (!S.user) { requireMember("use member features"); return; } U().toast("Coming to members soon"); },
  profileOpened: p => { if (p?.id && p.id !== S.me?.id && !sessionStorage.getItem("v-" + p.id)) { sessionStorage.setItem("v-" + p.id, 1); sb.from("profile_views").insert({ profile_id: p.id, source: "profile" }).then(() => {}); }
    if (p?.id) sb.from("yearbook_signatures").select("author_name,body,created_at").eq("profile_id", p.id).eq("status", "approved").order("created_at", { ascending: false }).then(({ data }) => {
      const w = $(".yb-wall"); if (!w || !data?.length) return; w.insertAdjacentHTML("afterbegin", data.map(s => `<div class="yb"><p>“${esc(s.body)}”</p><small>${esc(s.author_name)}</small></div>`).join("")); }); },
  searched: (res, F) => { const key = JSON.stringify(F); if (!F.q && !F.school && !F.city && !F.cat) return; clearTimeout(HA.act._st); HA.act._st = setTimeout(() => { if (HA.act._last === key) return; HA.act._last = key;
    const rows = res.filter(p => p.id).slice(0, 24).map(p => ({ profile_id: p.id, source: "search" })); if (rows.length) sb.from("profile_views").insert(rows).then(() => {}); }, 1500); },
  sign: async (p, body) => { if (!requireMember("sign yearbooks")) return false; if (!S.me) return false;
    const { error } = await sb.from("yearbook_signatures").insert({ profile_id: p.id, author_profile: S.me.id, author_name: S.me.full_name || S.user.email.split("@")[0], body });
    if (error) return fail(error); U().toast(`Signed. ${p.name.split(" ")[0]} will see it in their yearbook.`); return true; },
  nominate: async d => { const { error } = await sb.from("nominations").insert({ nominee: d.nominee, award: d.award || d.category || "", school: d.school || "", nominee_role: d.role || d.title || "", program: d.program || "award", nominee_email: d.nemail || "", nominee_city: d.city || "", links: d.links || "", relationship: d.relationship || "", why: d.why || d.reason || "", nominator_name: d.by || "", nominator_email: d.email || "" });
    return error ? fail(error, "Couldn’t send") : true; },
  joinSubmit: async (d, form) => {
    const btn = $("#jNext"); let pw = form.querySelector("[name=password]");
    if (!S.user && !pw) { form.querySelector('[data-step="2"] .fgrid2').insertAdjacentHTML("beforeend", `<label class="fl full">Create a password<input class="field" type="password" name="password" minlength="8" required autocomplete="new-password" placeholder="At least 8 characters"><small class="note">You’ll use this to sign in and keep building your page.</small></label>`); form.password.focus(); return; }
    btn.disabled = true; S.joining = true;
    try {
      const claim = new URLSearchParams(location.hash.split("?")[1] || "").get("claim");
      const pt = d.city && d.st ? await HA.F.geo.city(d.city, d.st).catch(() => null) : null;
      const upd = { full_name: d.name, categories: d.cats, employer: d.employer, consent_publish: new Date().toISOString(), ...(pt || {}), school: d.school, affiliation: d.aff, class_year: d.cls, organization: d.greek, headline: d.headline, category: d.cat, career_level: d.level, city: d.city, state: (d.st || "").toUpperCase(), business: d.business, website: d.url, about: d.bio, mentor: !!d.mentor, show_email: !!d.showEmail, status: "submitted" };
      Object.keys(upd).forEach(k => upd[k] === undefined && delete upd[k]);
      if (!S.user) {
        // the answers ride along in the account's metadata, so nothing is lost while they confirm their email
        const { data, error } = await sb.auth.signUp({ email: d.email, password: form.password.value, options: { emailRedirectTo: location.origin + location.pathname, data: { full_name: d.name, pending_join: { upd, claim: claim || "" } } } }); if (error) throw error;
        if (!data.session) { S.joining = false; HA.F.store.del("ha-join-draft"); form.innerHTML = `<div class="ok-box"><h3 class="h3">Check your email to confirm.</h3><p class="note">We sent a link to <b>${esc(d.email)}</b>. Open it and your page goes straight to review with everything you filled in here.</p></div>`; return; } }
      await loadMe();
      const { error } = await sb.from("profiles").update(upd).eq("id", S.me.id); if (error) throw error;
      if (claim) sb.from("nominations").insert({ nominee: d.name, award: "Claim request", nominee_role: claim, why: `Claim request for /p/${claim} from ${d.email}`, nominator_name: d.name, nominator_email: d.email });
      HA.F.store.del("ha-join-draft"); await loadMe(); S.joining = false; U().toast("Welcome to HBCU Achievers. Your page is in review."); if (location.hash === "#/me") U().route(); else location.hash = "#/me";
    } catch (er) { btn.disabled = false; S.joining = false; fail(er, "Couldn’t create your account"); }
  }
};
})();
