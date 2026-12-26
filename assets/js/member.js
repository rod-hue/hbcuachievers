/* Member tools: network, messages, business listing, Founding 1,000 yearbook entry, certificate and share graphic */
(() => {
const sb = HA.sb, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const U = () => HA.ui, B = () => HA.back, F = () => HA.F, S = HA.session, esc = s => HA.ui.esc(s ?? "");
const wh = async (q, ok) => { const { data, error } = await q; if (error) { B().fail(error); return null; } ok && U().toast(ok); return data ?? true; };
const who = "id,full_name,headline,slug,photo_url,school,status";
const KIND = { connect: "Connect", mentorship: "Mentorship", message: "Message", introduction: "Introduction", collaboration: "Collaboration" };

/* ---------- network ---------- */
function recommend(skip) {
  const m = B().toPerson(S.me), cats = m.cats || [], ints = (m.interests || []).map(x => x.toLowerCase());
  return HA.people.filter(p => p.id && p.id !== S.me.id && !skip.has(p.id) && p.open !== false).map(p => {
    const why = []; let n = 0;
    if (m.school && p.school === m.school) { n += 4; why.push(`${p.school}`); if (m.cls && p.cls === m.cls) { n += 3; why.push(`Class of ${p.cls}`); } }
    const c = (p.cats || []).find(x => cats.includes(x)); if (c) { n += 3; why.push(c); }
    if (m.city && p.city === m.city && p.st === m.st) { n += 3; why.push(p.city); } else if (m.st && p.st === m.st) { n += 1; why.push(p.st); }
    const i = (p.interests || []).find(x => ints.includes(x.toLowerCase())); if (i) { n += 2; why.push(i); }
    return { p, n, why };
  }).filter(x => x.n).sort((a, b) => b.n - a.n || a.p.name.localeCompare(b.p.name)).slice(0, 6);
}
async function network(box) {
  const me = S.me.id;
  const [{ data: cs, error }, { data: sv }, { data: bl }, { data: ms }] = await Promise.all([
    sb.from("connections").select(`*, from:requester(${who}), to:addressee(${who})`).or(`requester.eq.${me},addressee.eq.${me}`).order("created_at", { ascending: false }),
    sb.from("saved_profiles").select(`profile_id, p:profile_id(${who})`).order("created_at", { ascending: false }),
    sb.from("blocks").select(`blocked, p:blocked(${who})`),
    sb.from("messages").select("sender,recipient,body,created_at").or(`sender.eq.${me},recipient.eq.${me}`).order("created_at", { ascending: false }).limit(200)]);
  if (error) return B().fail(error);
  const blocked = new Set((bl || []).map(b => b.blocked)), all = (cs || []).filter(c => c.from && c.to).map(c => ({ ...c, other: c.requester === me ? c.to : c.from, mine: c.requester === me })).filter(c => !blocked.has(c.other.id));
  const wait = all.filter(c => !c.mine && c.status === "pending"), out = all.filter(c => c.mine && c.status === "pending"), linked = [...new Map(all.filter(c => c.status === "accepted").map(c => [c.other.id, c.other])).values()];
  const last = id => (ms || []).find(x => x.sender === id || x.recipient === id);
  const row = (o, mid, act) => `<div class="req"><div class="req-who">${B().photoEl(o, 46)}<div><b>${o.status === "published" ? `<a href="#/p/${esc(o.slug)}">${esc(o.full_name)}</a>` : esc(o.full_name || "Member")}</b><small>${esc(o.headline || o.school || "")}</small></div></div><div class="req-body">${mid}</div><div class="req-act">${act}</div></div>`;
  const rec = recommend(new Set([...blocked, ...all.filter(c => c.status !== "declined" && c.status !== "withdrawn").map(c => c.other.id)]));
  const panel = (t, rows, empty) => `<div class="panel"><h3 class="h3">${t}</h3>${rows || `<p class="empty-sm">${empty}</p>`}</div>`;
  box.innerHTML = panel("Waiting for your answer", wait.map(c => row(c.other, `<span class="pill pill-gold">${KIND[c.kind] || "Connect"}</span>${c.message ? `<p>“${esc(c.message)}”</p>` : ""}<small>${B().ago(c.created_at)} ago</small>`, `<button class="btn btn-gold btn-sm" data-acc="${c.id}">Accept</button><button class="btn btn-ghost btn-sm" data-dec="${c.id}">Decline</button>`)).join(""), "No requests right now.")
    + panel("Your connections", linked.map(o => { const l = last(o.id); return row(o, l ? `<p>${l.sender === me ? "You: " : ""}${esc(l.body.slice(0, 110))}</p><small>${B().ago(l.created_at)} ago</small>` : "", `<button class="btn btn-ghost btn-sm" data-msg="${o.id}">Message</button><button class="linkish" data-mail="${o.id}">Email</button>`); }).join(""), `No connections yet. <a href="#/find">Find an Achiever</a> and send a request.`)
    + panel("People you may want to meet", rec.map(({ p, why }) => row({ full_name: p.name, headline: p.headline, slug: p.slug, photo_url: p.photo, status: "published" }, `<small>In common: ${esc(why.join(", "))}</small>`, `<button class="btn btn-wine btn-sm" data-connect="${esc(p.slug)}">Connect</button>${p.mentor ? `<button class="btn btn-ghost btn-sm" data-gate="mentor" data-slug="${esc(p.slug)}">Ask to mentor</button>` : ""}`)).join(""), "Add your HBCU, profession, city and networking interests to your profile and matches will show here.")
    + F().premiumRail("dashboard", p => p.id !== me)
    + panel("Saved profiles", (sv || []).filter(x => x.p).map(x => row(x.p, "", `<button class="linkish" data-unsave="${x.profile_id}">Remove</button>`)).join(""), "Save a profile from its More menu to find it here.")
    + panel("Sent requests", out.map(c => row(c.other, `<span class="pill pill-mute">${KIND[c.kind] || "Connect"}</span>`, `<button class="linkish" data-wd="${c.id}">Withdraw</button>`)).join(""), "Nothing waiting on anyone.")
    + ((bl || []).length ? panel("Blocked", bl.filter(x => x.p).map(x => row(x.p, "", `<button class="linkish" data-unblock="${x.blocked}">Unblock</button>`)).join(""), "") : "");
  F().bindRails();
  box.onclick = async e => {
    const a = e.target.closest("[data-acc],[data-dec],[data-wd],[data-msg],[data-mail],[data-unsave],[data-unblock]"); if (!a) return; const d = a.dataset, again = () => network(box);
    if (d.acc || d.dec) return await wh(sb.from("connections").update({ status: d.acc ? "accepted" : "declined" }).eq("id", d.acc || d.dec), d.acc ? "Connected" : "Declined") && again();
    if (d.wd) return await wh(sb.from("connections").update({ status: "withdrawn" }).eq("id", d.wd), "Withdrawn") && again();
    if (d.unsave) return await wh(sb.from("saved_profiles").delete().eq("owner", me).eq("profile_id", d.unsave)) && again();
    if (d.unblock) return await wh(sb.from("blocks").delete().eq("blocker", me).eq("blocked", d.unblock), "Unblocked") && again();
    if (d.mail) { const { data } = await sb.rpc("contact_email", { pid: d.mail }); return data ? (location.href = "mailto:" + encodeURIComponent(data)) : U().toast("This member keeps their email private. Send a message instead."); }
    thread(linked.find(o => o.id === d.msg), again);
  };
}
async function thread(o, after) {
  U().sheet(`<span class="kicker">Messages</span><h2 class="h3" style="margin:8px 0 16px">${esc(o.full_name)}</h2><div class="thread" id="thr"></div><form id="thf"><label class="fl full">Your message<textarea class="field" name="body" rows="3" maxlength="2000" required></textarea></label><button class="btn btn-gold" style="margin-top:12px">Send</button></form>`, (d) => {
    const draw = async () => { const m = S.me.id, { data } = await sb.from("messages").select("*").or(`and(sender.eq.${m},recipient.eq.${o.id}),and(sender.eq.${o.id},recipient.eq.${m})`).order("created_at"); $("#thr", d).innerHTML = (data || []).map(x => `<div class="msg${x.sender === m ? " mine" : ""}"><p>${esc(x.body)}</p><small>${B().fmt(x.created_at)}</small></div>`).join("") || `<p class="empty-sm">No messages yet.</p>`; $("#thr", d).scrollTop = 1e6; };
    draw();
    $("#thf", d).onsubmit = async e => { e.preventDefault(); const t = e.target.body.value.trim(); if (!t) return; if (await wh(sb.from("messages").insert({ recipient: o.id, body: t }))) { e.target.reset(); draw(); after(); } };
  });
}
/* the More menu on a profile page */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-pmore]"); if (!b) return; const p = U().bySlug[b.dataset.pmore]; if (!p) return;
  if (!B().requireMember("save, introduce or report")) return; if (!S.me) return; if (p.id === S.me.id) return void (location.hash = "#/me");
  U().sheet(`<span class="kicker">${esc(p.name)}</span><h2 class="h3" style="margin:8px 0 18px">What would you like to do?</h2>
    <div class="acts"><button class="btn btn-ghost" data-a="save">Save this profile</button><button class="btn btn-ghost" data-a="introduction">Introduce myself</button><button class="btn btn-ghost" data-a="collaboration">Propose working together</button></div>
    <form id="mi" hidden><label class="fl full">Your note<textarea class="field" name="t" rows="4" maxlength="600" required></textarea></label><button class="btn btn-gold" style="margin-top:12px">Send</button></form>
    <hr class="hr"><div class="acts"><button class="linkish danger" data-a="report">Report this profile</button><button class="linkish danger" data-a="block">Block this member</button></div><p class="note">Blocking stops requests and messages between you. They are not told.</p>`, (d, close) => {
    let mode;
    $$("[data-a]", d).forEach(x => x.onclick = async () => { const a = x.dataset.a;
      if (a === "save") { if (await wh(sb.from("saved_profiles").upsert({ owner: S.me.id, profile_id: p.id }, { ignoreDuplicates: true }), "Saved to your network page")) close(); return; }
      if (a === "block") { if (confirm(`Block ${p.name}?`) && await wh(sb.from("blocks").upsert({ blocker: S.me.id, blocked: p.id }, { ignoreDuplicates: true }), "Blocked")) close(); return; }
      mode = a; $("#mi", d).hidden = false; $("#mi textarea", d).placeholder = a === "report" ? "Tell us what is wrong. Only our staff will see this." : a === "introduction" ? "Say who you are and why you would like to meet." : "Describe the project or opportunity."; $("#mi textarea", d).focus(); });
    $("#mi", d).onsubmit = async ev => { ev.preventDefault(); const t = ev.target.t.value.trim(); if (!t) return;
      if (mode === "report") { if (await wh(sb.from("reports").insert({ reporter: S.me.id, profile_id: p.id, reason: t }), "Thank you. Our staff will review it.")) close(); }
      else { await B().request(p.slug, mode, null, t); close(); } };
  });
});

/* ---------- business listing ---------- */
const BZ = [["name", "Business name", 1], ["owner_name", "Owner"], ["category", "Category", 1, "cat"], ["school", "HBCU connection", 0, "school"], ["city", "City"], ["state", "State"], ["service_area", "Service area"], ["blurb", "What the business does", 1, "area"], ["services", "Services", 0, "area"], ["url", "Website"], ["shop_url", "Online store link"], ["booking_url", "Booking link"], ["email", "Public email"], ["phone", "Public phone"]];
async function business(box) {
  const { data, error } = await sb.from("businesses").select("*").eq("profile_id", S.me.id).order("name"); if (error) return B().fail(error);
  const list = data || [];
  box.innerHTML = `<div class="panel"><div class="row-between"><h3 class="h3">Your businesses</h3><button class="btn btn-gold btn-sm" data-bz="new">Add a business</button></div><p class="note" style="margin-bottom:12px">Listings are free. Our staff reviews each one before it appears in the directory, and checks ownership before we call a business HBCU alumni owned.</p>
  ${list.map(b => `<div class="nom"><div><b>${esc(b.name)}</b> <span class="pill pill-${b.status === "approved" ? "ok" : b.status === "pending" ? "gold" : "mute"}">${b.status === "approved" ? "Live" : b.status === "pending" ? "In review" : esc(b.status)}</span>${b.ownership_verified ? ' <span class="pill pill-ok">Ownership verified</span>' : ""}<small>${esc([b.category, b.city, b.state].filter(Boolean).join(" · "))}</small></div><div class="req-act"><button class="btn btn-ghost btn-sm" data-bz="${b.id}">Edit</button><button class="linkish danger" data-bzdel="${b.id}">Remove</button></div></div>`).join("") || `<p class="empty-sm">Nothing listed yet.</p>`}</div>`;
  box.onclick = async e => {
    const del = e.target.closest("[data-bzdel]"), ed = e.target.closest("[data-bz]");
    if (del) { const b = list.find(x => x.id === del.dataset.bzdel); if (confirm(`Remove ${b.name} from the directory? This can't be undone.`) && await wh(sb.from("businesses").delete().eq("id", b.id), "Removed")) business(box); return; }
    if (!ed) return; const b = list.find(x => x.id === ed.dataset.bz) || { owner_name: S.me.full_name, school: S.me.school, city: S.me.city, state: S.me.state, relation: "alumni_owned" };
    U().sheet(`<h2 class="h2" style="margin-bottom:18px">${b.id ? "Edit your listing" : "Add a business"}</h2><form id="bzf" class="fgrid2">${BZ.map(([k, l, req, t]) => `<label class="fl${t === "area" || k === "name" ? " full" : ""}">${l}${t === "area" ? `<textarea class="field" name="${k}" rows="3" maxlength="600"${req ? " required" : ""}>${esc(b[k])}</textarea>` : t === "cat" ? `<select class="field" name="${k}" required><option value="">Choose</option>${F().opts(HA.categories, HA.catName(b[k]))}</select>` : t === "school" ? `<select class="field" name="${k}"><option value="">Choose</option>${F().opts(HA.schools.map(s => s.name), b[k])}</select>` : `<input class="field" name="${k}" value="${esc(b[k])}" maxlength="200"${req ? " required" : ""}${/url/.test(k) ? ' type="url" placeholder="https://"' : ""}>`}</label>`).join("")}
      <label class="fl full">Relationship<select class="field" name="relation"><option value="alumni_owned"${b.relation === "alumni_owned" ? " selected" : ""}>Owned by an HBCU graduate or attendee</option><option value="connected"${b.relation !== "alumni_owned" ? " selected" : ""}>Connected to the HBCU community</option></select></label>
      <label class="fl full">Logo<input class="field" type="file" name="logo" accept="image/png,image/jpeg,image/webp"></label></form><div class="sheet-acts"><span style="flex:1"></span><button class="btn btn-gold" id="bzs">Send for review</button></div>`, (d, close) => {
      $("#bzs", d).onclick = async () => { const f = $("#bzf", d); if (!f.reportValidity()) return; const v = Object.fromEntries(new FormData(f)), file = v.logo; delete v.logo; v.state = v.state.toUpperCase();
        if (file && file.size) { if (file.size > 4e6) return U().toast("Please use a logo under 4 MB"); const path = `${S.user.id}/logo-${Date.now()}.${file.type.split("/")[1].replace("jpeg", "jpg")}`; const r = await sb.storage.from("photos").upload(path, file, { contentType: file.type }); if (r.error) return B().fail(r.error, "Upload failed"); v.logo_url = sb.storage.from("photos").getPublicUrl(path).data.publicUrl; }
        if (await wh(b.id ? sb.from("businesses").update(v).eq("id", b.id) : sb.from("businesses").insert({ ...v, profile_id: S.me.id }), "Sent for review")) { close(); business(box); } };
    });
  };
}

/* ---------- yearbook: selection, portrait, reflections, approval ---------- */
const ASKS = ["What role did your HBCU experience play in shaping your professional journey?", "What accomplishment holds the greatest personal significance for you?", "What lessons from your HBCU experience continue to influence your work?", "How have you contributed to your profession or community?", "What advice would you offer the next generation of HBCU students?", "What does carrying forward the HBCU legacy mean to you?"];
async function yearbook(box) {
  const me = S.me.id, [{ data: sel }, { data: ph }, { data: rf }, { data: sg }, { data: ap }] = await Promise.all([
    sb.from("whos_who_selections").select("*").eq("profile_id", me).order("edition", { ascending: false }), sb.from("yearbook_photos").select("*").eq("profile_id", me).eq("edition", 2027).maybeSingle(),
    sb.from("reflections").select("*").eq("profile_id", me).eq("edition", 2027).maybeSingle(), sb.from("yearbook_signatures").select("*").eq("profile_id", me).order("created_at", { ascending: false }),
    sb.from("applications").select("id").eq("edition", 2027).limit(1)]);
  const s = (sel || []).find(x => x.edition === 2027 && x.status !== "withdrawn"), on = s && ["accepted", "published"].includes(s.status), pub = s && s.status === "published";
  const intro = !s ? `<h3 class="h3">The Founding 1,000</h3><p>${(ap || []).length ? "Your registration is in. If the committee selects you, you will accept here." : F().isOpen() ? "Register to be considered for the 2027 Who's Who. Registration is free." : "Registration for this edition has closed."}</p>${(ap || []).length || !F().isOpen() ? "" : `<a class="btn btn-gold btn-sm" href="#/founding/register" style="margin-top:12px">Register for 2027 Consideration</a>`}`
    : s.status === "selected" ? `<span class="kicker">You have been selected</span><h3 class="h2" style="margin:8px 0 12px">Welcome to the Founding 1,000.</h3><p>The selection committee chose you for the 2027 Who's Who of HBCU Achievers. Accept to begin your yearbook entry. There is nothing to pay.</p><div class="hero-ctas" style="margin-top:18px"><button class="btn btn-gold" data-ans="1">Accept the recognition</button><button class="btn btn-ghost" data-ans="">Decline</button></div>`
    : s.status === "declined" ? `<h3 class="h3">You declined this recognition.</h3><p>If you change your mind, write to us before the edition is published.</p>`
    : `<span class="kicker">Inaugural Class of 2027</span><h3 class="h2" style="margin:8px 0 12px">${pub ? "You are in the yearbook." : "Your yearbook entry"}</h3><ol class="mini-steps"><li class="done">Recognition accepted</li><li class="${ph ? (ph.status === "approved" ? "done" : "now") : "now"}">Yearbook portrait ${ph ? (ph.status === "approved" ? "approved" : ph.status === "replace" ? "needs a new photo" : "in review") : "needed"}</li><li class="${S.me.status === "published" ? "done" : "now"}">Your profile ${S.me.status === "published" ? "is live" : "needs to be approved"}</li><li class="${s.profile_approved_at ? "done" : "now"}">${s.profile_approved_at ? "You approved your entry" : "Approve your entry"}</li><li class="${pub ? "done" : ""}">Published</li></ol>
      ${!pub && !s.profile_approved_at ? `<button class="btn btn-gold" data-ok style="margin-top:14px">Approve my entry</button><p class="note">This confirms your profile and portrait are correct for the permanent record.</p>` : ""}${pub ? `<div class="hero-ctas" style="margin-top:16px"><button class="btn btn-gold" data-dl="cert">Download certificate</button><button class="btn btn-ghost" data-dl="card">Download share graphic</button><button class="btn btn-ghost" data-dl="seal">Download emblem</button></div>` : ""}`;
  const pos = (ph && ph.pos) || { x: 50, y: 20, z: 1 }, ans = (rf && rf.answers) || {};
  box.innerHTML = `<div class="panel">${intro}</div>
  ${on ? `<form class="panel" id="ypf"><h3 class="h3">Yearbook portrait</h3>${ph && ph.note ? `<div class="ed-note"><b>From the editors</b><p>${esc(ph.note)}</p></div>` : ""}<div class="ypgrid"><div><div class="ypframe" id="ypFrame">${ph ? `<img src="${esc(ph.url)}" alt="Your yearbook portrait">` : "<span>3:4 portrait</span>"}</div></div><div>
      <p class="note">A recent, professional portrait, 1200 × 1600 pixels or larger. JPG, PNG or WebP. Keep your whole head inside the frame.</p>
      <label class="btn btn-ghost btn-sm" style="cursor:pointer;margin:12px 0">${ph ? "Replace the photo" : "Choose a photo"}<input type="file" id="ypFile" accept="image/jpeg,image/png,image/webp" hidden></label><p class="note" id="ypMsg" role="status"></p>
      <label class="fl full">Side to side<input type="range" name="x" min="0" max="100" value="${+pos.x}"></label><label class="fl full">Up and down<input type="range" name="y" min="0" max="100" value="${+pos.y}"></label><label class="fl full">Zoom<input type="range" name="z" min="1" max="2.5" step="0.05" value="${+pos.z}"></label>
      <label class="fl full">Caption<input class="field" name="caption" maxlength="160" value="${esc(ph && ph.caption)}"></label><label class="fl full">Photographer<input class="field" name="photographer" maxlength="120" value="${esc(ph && ph.photographer)}"></label>
      <label class="ck"><input type="checkbox" name="rights"${ph && ph.rights ? " checked" : ""}><span>I own this photo or have permission to use it, and HBCU Achievers may publish it in the yearbook and on this website.</span></label><button class="btn btn-gold">Save portrait</button></div></div></form>
  <form class="panel" id="rff"><h3 class="h3">Your reflections</h3><p class="note" style="margin-bottom:14px">Answer as many as you like. Editors choose features on the strength of the story, never on membership, and nothing is quoted without your approval.</p>${ASKS.map((q, i) => `<label class="fl full" style="margin-bottom:14px">${q}<textarea class="field" name="a${i}" rows="3" maxlength="1500">${esc(ans["a" + i])}</textarea></label>`).join("")}<label class="ck"><input type="checkbox" name="quote_ok"${rf && rf.quote_ok ? " checked" : ""}><span>The editors may quote these answers. They will show me the quote first.</span></label><button class="btn btn-ghost">Save reflections</button></form>` : ""}
  <div class="panel"><h3 class="h3">Signatures</h3><p class="note" style="margin-bottom:12px">Notes appear on your page after you approve them.</p>${(sg || []).map(x => `<div class="req"><div class="req-body"><p style="font:italic 400 19px/1.5 var(--f-d)">“${esc(x.body)}”</p><small>${esc(x.author_name)} · ${B().ago(x.created_at)} ago</small></div><div class="req-act">${x.status === "approved" ? `<button class="linkish" data-hide="${x.id}">Hide</button>` : `<button class="btn btn-gold btn-sm" data-show="${x.id}">Show on my page</button>${x.status === "pending" ? `<button class="linkish" data-hide="${x.id}">Hide</button>` : ""}`}</div></div>`).join("") || `<p class="empty-sm">No signatures yet.</p>`}</div>`;
  const again = () => yearbook(box);
  box.onclick = async e => { const a = e.target.closest("[data-ans],[data-ok],[data-dl],[data-show],[data-hide]"); if (!a) return; const d = a.dataset;
    if ("ans" in d) { if (!d.ans && !confirm("Decline the recognition?")) return; return await wh(sb.rpc("respond_selection", { sel: s.id, accept: !!d.ans }), d.ans ? "Accepted. Congratulations!" : "Declined") && again(); }
    if ("ok" in d) { if (!ph && !confirm("You have not added a yearbook portrait. We will use your profile photo. Approve anyway?")) return; return await wh(sb.rpc("approve_my_entry", { sel: s.id }), "Approved. Thank you.") && again(); }
    if (d.show || d.hide) return await wh(sb.from("yearbook_signatures").update({ status: d.show ? "approved" : "hidden" }).eq("id", d.show || d.hide)) && again();
    a.disabled = true; try { await ({ cert: certificate, card: shareCard, seal: emblem })[d.dl](s.snapshot || {}); } catch (er) { B().fail(er, "Could not make the file"); } a.disabled = false; };
  const f = $("#ypf"); if (!f) return; let file = null, dim = ph ? [ph.w, ph.h] : null;
  const place = () => { const i = $("#ypFrame img"); if (i) i.style.cssText = F().posCss({ x: f.x.value, y: f.y.value, z: f.z.value }); }; place(); ["x", "y", "z"].forEach(k => f[k].addEventListener("input", place));
  $("#ypFile").onchange = async e => { const x = e.target.files[0]; if (!x) return; if (!/^image\/(jpeg|png|webp)$/.test(x.type)) return U().toast("Please use a JPG, PNG or WebP photo"); if (x.size > 2e7) return U().toast("Please use a photo under 20 MB");
    const bmp = await createImageBitmap(x).catch(() => null); if (!bmp) return U().toast("We could not read that photo"); $("#ypMsg").textContent = `${bmp.width} × ${bmp.height}. ${bmp.width < 1200 || bmp.height < 1600 ? "This is smaller than we recommend and may print soft. A larger file is better." : "Good size for the yearbook."}`;
    const k = Math.min(1, 2400 / Math.max(bmp.width, bmp.height)), c = document.createElement("canvas"); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
    file = await new Promise(r => c.toBlob(r, "image/jpeg", .92)); dim = [c.width, c.height]; $("#ypFrame").innerHTML = `<img src="${URL.createObjectURL(file)}" alt="Preview of your yearbook portrait">`; f.x.value = 50; f.y.value = 20; f.z.value = 1; place(); };
  f.onsubmit = async e => { e.preventDefault(); if (!file && !ph) return U().toast("Choose a photo first"); if (!f.rights.checked) return U().toast("Please confirm you have permission to use the photo"); let url = ph && ph.url;
    if (file) { const path = `${S.user.id}/yearbook-2027-${Date.now()}.jpg`, r = await sb.storage.from("photos").upload(path, file, { contentType: "image/jpeg" }); if (r.error) return B().fail(r.error, "Upload failed"); url = sb.storage.from("photos").getPublicUrl(path).data.publicUrl; }
    await wh(sb.from("yearbook_photos").upsert({ profile_id: me, edition: 2027, url, w: dim && dim[0], h: dim && dim[1], pos: { x: +f.x.value, y: +f.y.value, z: +f.z.value }, caption: f.caption.value, photographer: f.photographer.value, rights: true }, { onConflict: "profile_id,edition" }), "Portrait sent to the editors") && again(); };
  $("#rff").onsubmit = async e => { e.preventDefault(); const v = Object.fromEntries(new FormData(e.target)), q = !!v.quote_ok; delete v.quote_ok; await wh(sb.from("reflections").upsert({ profile_id: me, edition: 2027, answers: v, quote_ok: q, updated_at: new Date().toISOString() }, { onConflict: "profile_id,edition" }), "Saved"); };
}

/* ---------- downloads (published honorees only) ---------- */
const img = src => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => no(new Error("The picture did not load")); i.src = src; });
const sealImg = () => img("data:image/svg+xml;charset=utf-8," + encodeURIComponent(F().sealBig.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200" ').replace(/url\(#gGold\)/g, "#c9a35a")));
const canvas = async (w, h) => { await Promise.all(["400 90px Fraunces", "italic 400 60px Fraunces", "600 30px Manrope"].map(f => document.fonts.load(f))); const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const save = (c, n) => new Promise(r => c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = n; a.click(); r(); }, "image/png"));
const line = (g, t, x, y, max, font, size, color) => { let z = size; do g.font = font.replace("%", z); while (g.measureText(t).width > max && (z -= 2) > 12); g.fillStyle = color; g.fillText(t, x, y); };
function cover(g, i, x, y, w, h, p) { p = p || { x: 50, y: 20, z: 1 }; const k = Math.max(w / i.width, h / i.height), z = +p.z || 1, fx = (+p.x || 50) / 100, fy = (+p.y || 20) / 100; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + w * fx, y + h * fy); g.scale(z, z); g.translate(-(x + w * fx), -(y + h * fy)); g.drawImage(i, x + (w - i.width * k) * fx, y + (h - i.height * k) * fy, i.width * k, i.height * k); g.restore(); }
async function certificate(s) {
  const [c, g] = await canvas(2200, 1700), sl = await sealImg(), nm = s.name + (s.credentials ? ", " + s.credentials : ""); g.fillStyle = "#fbf7ef"; g.fillRect(0, 0, 2200, 1700); g.strokeStyle = "#6b1226"; g.lineWidth = 18; g.strokeRect(60, 60, 2080, 1580); g.strokeStyle = "#c9a35a"; g.lineWidth = 4; g.strokeRect(92, 92, 2016, 1516);
  g.textAlign = "center"; line(g, "Who's Who of HBCU Achievers", 1100, 300, 1800, "400 %px Fraunces", 120, "#6b1226"); line(g, "This certifies that", 1100, 450, 1600, "italic 400 %px Fraunces", 48, "#5e544a"); line(g, nm, 1100, 620, 1800, "400 %px Fraunces", 140, "#0a0809"); if (s.school) line(g, s.school, 1100, 715, 1700, "600 %px Manrope", 42, "#5e544a");
  line(g, "is a member of The Founding 1,000,", 1100, 850, 1700, "400 %px Fraunces", 58, "#0a0809"); line(g, "the Inaugural Class of 2027, selected for professional accomplishment, leadership and service.", 1100, 925, 1750, "400 %px Fraunces", 46, "#0a0809"); g.drawImage(sl, 900, 1010, 400, 400); line(g, "Rooted in Legacy. Connected by Excellence. United in Purpose.", 1100, 1525, 1700, "italic 400 %px Fraunces", 42, "#6b1226"); return save(c, "founding-1000-certificate.png");
}
async function shareCard(s) {
  const [c, g] = await canvas(1080, 1350), sl = await sealImg(), bg = g.createLinearGradient(0, 0, 0, 1350); bg.addColorStop(0, "#7d1730"); bg.addColorStop(1, "#230509"); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350); g.strokeStyle = "#c9a35a"; g.lineWidth = 3; g.strokeRect(32, 32, 1016, 1286); g.textAlign = "left";
  line(g, "Who's Who of HBCU Achievers", 80, 130, 920, "400 %px Fraunces", 68, "#e9cf95"); if (s.photo) cover(g, await img(s.photo), 80, 180, 585, 780, s.pos); g.drawImage(sl, 715, 420, 290, 290);
  line(g, s.name + (s.credentials ? ", " + s.credentials : ""), 80, 1065, 920, "400 %px Fraunces", 82, "#fbf7ef"); line(g, s.headline || "", 80, 1125, 920, "600 %px Manrope", 32, "#e8dcc6"); line(g, [s.school, s.class_year].filter(Boolean).join(", "), 80, 1175, 920, "600 %px Manrope", 30, "#e9cf95"); line(g, "The Founding 1,000. Inaugural Class of 2027.", 80, 1262, 920, "italic 400 %px Fraunces", 38, "#e9cf95"); return save(c, "founding-1000.png");
}
async function emblem() { const [c, g] = await canvas(1200, 1200); g.drawImage(await sealImg(), 0, 0, 1200, 1200); return save(c, "founding-1000-emblem.png"); }
HA.meMore = { network, business, yearbook, _draw: { certificate, shareCard } };
})();
