/* HBCU Achievers · single-page app (hash router, no build step) */
(() => {
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $("#app");
const P = HA.people;
const bySlug = Object.fromEntries(P.map(p => [p.slug, p]));
const RECAP = "https://drive.google.com/file/d/1wa0yEUAI7RocCoPhdaV6J-isClHTCuZn/preview";
const CONTACT = "chris@voteinfluencers.com";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- icons ---------- */
const I = {
  arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  cap: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/></svg>',
  bag: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  msg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-11.6 7.1L3 21l1.9-6.4A8 8 0 1 1 21 12z"/></svg>',
  share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3 6.5 7 .8-5.2 4.8 1.4 7L12 17.6 5.8 21.1l1.4-7L2 9.3l7-.8z"/></svg>',
  heart: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9z"/></svg>',
  pen: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>'
};
const seal = (c = "seal") => `<svg class="${c}" aria-label="Verified achiever"><use href="#seal"/></svg>`;

/* ---------- avatars ---------- */
const av = (p, s = 56, ring = false, live = false) => {
  const [h1, h2] = p.tone || [345, 42];
  const inner = `<div class="av" style="--s:${s}px;--h1:${h1};--h2:${h2}">${esc(p.initials)}${p.photo ? `<img src="${p.photo}" alt="${esc(p.name)}" loading="lazy">` : ""}</div>`;
  return ring ? `<span class="av-ring${live ? " live" : ""}">${inner}</span>` : inner;
};
const verified = p => p.real && (p.founder || p.honoree || p.team);
const badgeLine = p => HA.F.chips(p) + (p.founder ? `<span class="tag">Founder</span>` : p.team ? `<span class="tag">Vote Influencers</span>` : "");
const schoolLine = p => p.school ? `${esc(p.school)}${p.cls ? ` · ${p.affiliation === "Student" ? "Class of" : "’"}${p.affiliation === "Student" ? " " + p.cls : p.cls.slice(2)}` : ""}` : "";
const loc = p => [p.city, p.st].filter(Boolean).join(", ");

/* ---------- cards ---------- */
const aCard = p => `
<a class="acard rv" href="#/p/${p.slug}">
  <div class="top"><span class="av-wrap">${av(p, 72, true)}${HA.I ? HA.I.dot(p) : ""}</span><span class="go">${I.arrow}</span></div>
  <div><div class="nm">${esc(p.name)} ${verified(p) ? seal() : ""}</div></div>
  <div class="hd">${esc(p.headline)}</div>
  <div class="ft">${HA.F.chips(p)}${p.school ? `<span class="tag">${esc(p.school)}</span>` : ""}${p.sample ? `<span class="sample-flag">Sample</span>` : ""}</div>
</a>`;

const yCard = p => {
  const [h1, h2] = p.tone || [345, 42];
  return `
<div class="ycard${p.premium ? " is-prem" : ""}" style="--h1:${h1};--h2:${h2}">
  <div class="cv" data-yr="${p.cls ? "’" + p.cls.slice(2) : p.honoree ? "’" + String(p.honoree).slice(2) : "HA"}"></div>
  <div class="bd">
    <span class="av-wrap">${av(p, 68, true)}${HA.I ? HA.I.dot(p) : ""}</span>
    <div>
      <div class="nm">${esc(p.name)}${p.credentials ? `, ${esc(p.credentials)}` : ""} ${verified(p) ? seal() : ""}</div>
      <div class="hd">${esc(p.headline)}</div>
      ${p.school ? `<div class="sc">${schoolLine(p)}</div>` : p.honoree ? `<div class="sc">HBCU Achiever Awards · ${p.honoree} Honoree</div>` : ""}
      ${loc(p) ? `<div class="ct">${esc(loc(p))}</div>` : ""}
      <div class="bdgs">${HA.F.chips(p)}</div>
    </div>
    <div class="ft">
      <a class="btn btn-ghost" href="#/p/${p.slug}">View profile</a>
      ${p.open === false ? "" : `<button class="btn btn-wine" data-connect="${p.slug}">${I.plus} Connect</button>`}
    </div>
    ${p.sample ? `<div style="margin-top:10px"><span class="sample-flag">Sample profile</span></div>` : ""}
  </div>
</div>`;
};

/* ---------- constellation canvas ---------- */
function constellation(canvas, opts = {}) {
  const ctx = canvas.getContext("2d");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  let W, H, nodes, raf, mouse = { x: -999, y: -999 };
  const N = opts.n || 70, link = opts.link || 150;
  const resize = () => {
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    nodes = Array.from({ length: N }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: Math.random() * 1.8 + .6, g: Math.random() < .25 }));
  };
  const tick = () => {
    ctx.clearRect(0, 0, W, H);
    for (const n of nodes) {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 0 || n.x > W) n.vx *= -1;
      if (n.y < 0 || n.y > H) n.vy *= -1;
      const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
      if (d < 180) { n.x -= dx * .002; n.y -= dy * .002; }
    }
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < link) { ctx.strokeStyle = `rgba(233,207,149,${(1 - d / link) * .16})`; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
    }
    for (const n of nodes) {
      ctx.fillStyle = n.g ? "rgba(233,207,149,.9)" : "rgba(196,70,98,.7)";
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, 7); ctx.fill();
      if (n.g) { ctx.fillStyle = "rgba(233,207,149,.08)"; ctx.beginPath(); ctx.arc(n.x, n.y, n.r * 6, 0, 7); ctx.fill(); }
    }
    raf = requestAnimationFrame(tick);
  };
  resize(); tick();
  const onMove = e => { const r = canvas.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; };
  addEventListener("resize", resize); addEventListener("mousemove", onMove);
  return () => { cancelAnimationFrame(raf); removeEventListener("resize", resize); removeEventListener("mousemove", onMove); };
}

/* ======================================================================
   VIEWS
   ====================================================================== */
const featured = () => ["christopher-smith", "makeda-mclune", "keisha-mulfort", "amaris-johnson", "brittany-holloman", "frederica-wilson", "killer-mike", "glenda-glover"].map(s => bySlug[s]).filter(Boolean);
const X = () => HA.F, safeUrl = u => /^https?:\/\//i.test(u || "") ? u : "";

function vHome() {
  const F_ = X(), D = F_.D, tickerItems = P.filter(p => p.honoree).map(p => `${p.name} · ${p.honoree} Honoree`);
  const stories = P.flatMap(p => (p.features || []).filter(f => safeUrl(f.url) && f.title).slice(0, 1).map(f => ({ ...f, p }))).slice(0, 3);
  const prem = F_.premiumRail("home"), schools = F_.eligible(), topS = [...schools].map(s => [s, membersOf(s).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const biz = allBiz().slice(0, 3);
  return `
<section class="hero">
  <video class="hero-vid" autoplay muted loop playsinline preload="metadata" poster="assets/video/hero-poster.jpg"><source src="assets/video/hero-2026.mp4" type="video/mp4"></video>
  <canvas id="heroCv"></canvas>
  <div class="wrap hero-grid">
    <div>
      <span class="kicker rv">Rooted in Legacy. Connected by Excellence. United in Purpose.</span>
      <h1 class="h1 rv">Where HBCU Excellence <span class="it gold-text">Comes Together</span></h1>
      <p class="lede rv">Discover accomplished individuals, reconnect with fellow alumni, expand your professional network and support businesses built by members of our HBCU community.</p>
      <form class="search rv" id="heroSearch" role="search">
        ${I.search}<input name="q" placeholder="Attorneys in Charlotte, FAMU grads in Atlanta…" aria-label="Find an HBCU Achiever">
        <button class="btn btn-gold btn-sm" type="submit">Search</button>
      </form>
      <div class="hero-ctas rv"><a class="btn btn-gold" href="#/find">Find an HBCU Achiever ${I.arrow}</a><a class="btn btn-ghost" href="#/join">Join the Network</a><a class="btn btn-ghost" href="#/founding">Explore the Founding 1,000</a></div>
      <div class="hero-links rv"><a href="#/businesses">Support HBCU Businesses</a><a href="#/nominate">Nominate an Achiever</a></div>
    </div>
    <div class="stack" id="stack">
      <div class="glow-ring"></div>
      ${["keisha-mulfort:c2", "amaris-johnson:c3", "christopher-smith:c1"].map(x => x.split(":")).filter(x => bySlug[x[0]]).map(x => heroCard(bySlug[x[0]], x[1])).join("")}
    </div>
  </div>
</section>
<div class="ticker"><div class="row">${[0, 1].map(() => `<span>${tickerItems.join("</span><span>")}</span>`).join("")}</div></div>

<section class="sec"><div class="wrap essay"><div><h2 class="h2 rv">Our institutions shaped us. Our accomplishments distinguish us. <span class="it gold-text">Our connections move us forward.</span></h2></div><div class="prose rv">
  <p>The HBCU experience has always been about more than earning a degree. It is about discovering purpose, building lifelong relationships, cultivating leadership and understanding the responsibility that comes with opportunity.</p>
  <p>HBCU Achievers brings that experience beyond the campus and into a national community of professionals, entrepreneurs, educators, public servants, innovators and leaders.</p>
  <p>Whether you are establishing your career, leading an organization, building a business or creating opportunities for the next generation, there is a place for your story within HBCU Achievers.</p>
</div></div></section>

<section class="fband"><div class="wrap fhero-g"><a class="fhero-c rv" href="#/yearbook" aria-label="Open the inaugural yearbook">${F_.cover()}</a><div class="rv">
  <span class="kicker">Inaugural Class of 2027</span><h2 class="h2">One Thousand Stories. <span class="it">One Extraordinary Legacy.</span></h2>
  <p class="lede">${F_.isOpen() ? "The first Who's Who of HBCU Achievers will recognize 1,000 people from HBCUs across the nation. Register yourself or nominate someone whose work deserves to be on the record." : esc(F_.camp().closed_message)}</p>
  ${F_.countdown()}<div class="hero-ctas">${F_.regBtn()}<a class="btn btn-ghost" href="#/founding">About the Founding 1,000</a></div>
  <p class="note">${F_.isOpen() ? `Registration closes ${F_.closeDay()}. ` : ""}Registration does not guarantee selection, and Premium membership is not required.</p></div></div></section>

<section class="sec"><div class="wrap">
  <div class="sec-head"><div><span class="kicker">${prem ? "Premium members" : "Faces of the family"}</span><h2 class="h2">Meet the Professionals Moving <span class="it">Our Legacy Forward</span></h2></div>${prem ? "" : `<div style="display:flex;gap:10px"><button class="btn btn-ghost btn-sm" data-rail="-1" aria-label="Scroll left">←</button><button class="btn btn-ghost btn-sm" data-rail="1" aria-label="Scroll right">→</button></div>`}</div>
  <p class="lede" style="margin-bottom:30px">Discover members of the HBCU Achievers community whose professional journeys, businesses and contributions reflect the remarkable talent within our network.</p>
  ${prem || `<div class="rail" id="rail">${featured().map(aCard).join("")}</div>`}
</div></section>

<section class="awards-band">
  <div class="ph"><img class="phimg" src="assets/img/chris-stage.jpg" alt="Christopher Smith on stage at the HBCU Achiever Awards" loading="lazy"></div>
  <div class="tx"><span class="kicker">HBCU Achiever Awards</span><h2 class="h2" style="margin-top:18px;color:#fff">Celebrating Those Who Carry <span class="it" style="color:var(--gold-2)">the Legacy Forward</span></h2>
    <p class="lede" style="color:#ecc9d1;margin-top:22px">The 3rd annual awards on September 17, 2026 honored Congresswoman Frederica S. Wilson, Amaris L. Johnson, Dr. Brittany A. Holloman, Nathan “World Wide Nate” Fluellen, Hamilton Grant, Keisha Mulfort, J.D., Alan B. Williams and Terrance Woodbury.</p>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:28px"><a class="btn btn-gold" href="#/awards">See the honorees ${I.arrow}</a><button class="btn btn-ghost" data-recap style="color:#fff">${I.play} Watch the recap</button></div></div>
</section>
<section class="sec" style="padding-bottom:0"><div class="wrap"><div class="mosaic">
  <figure class="m1 rv"><img src="assets/img/presentation.jpg" alt="Honoree receives an HBCU Achiever Award on stage" loading="lazy"></figure><figure class="m2 rv"><img src="assets/img/crowd.jpg" alt="A packed room at the 2026 HBCU Achiever Awards" loading="lazy"></figure><figure class="m3 rv"><img src="assets/img/crystals.jpg" alt="Crystal HBCU Achiever Awards" loading="lazy"></figure><figure class="m4 rv"><img src="assets/img/group-sisters.jpg" alt="Guests on the red carpet" loading="lazy"></figure><figure class="m5 rv"><img src="assets/img/wilson-tribute.jpg" alt="Tribute to honoree Congresswoman Frederica S. Wilson" loading="lazy"></figure></div></div></section>
${bookletFeature()}

<section class="sec light"><div class="wrap"><div class="sec-head"><div><span class="kicker">Who's Who of HBCU Achievers</span><h2 class="h2">The Institutions <span class="it">That Shaped Us</span></h2></div><p class="lede">Every HBCU carries a distinct history, a proud tradition and generations of people whose accomplishments extend far beyond the campus.</p></div>
  <div class="schools">${topS.map(([s, n]) => schoolCard(s, n)).join("")}</div><div class="hero-ctas"><a class="btn btn-dark" href="#/schools">Explore all ${schools.length} HBCUs ${I.arrow}</a></div></div></section>

<section class="sec"><div class="wrap"><div class="sec-head"><div><span class="kicker">By profession</span><h2 class="h2">Excellence Across <span class="it">Every Profession</span></h2></div><p class="lede">Educators, physicians, attorneys, founders, service members, artists and public servants.</p></div>
  <div class="cat-cloud big">${HA.categories.map(c => `<a href="#/find?cat=${encodeURIComponent(c)}">${esc(c)}</a>`).join("")}</div></div></section>

<section class="sec" style="padding-top:0"><div class="wrap"><div class="sec-head"><div><span class="kicker">Near you</span><h2 class="h2">Find HBCU Achievers <span class="it">where you live</span></h2></div><div class="hero-ctas" style="margin:0"><a class="btn btn-gold" href="#/find?near=1">Use my location</a><a class="btn btn-ghost" href="#/find?area=1">Search by city or ZIP</a></div></div>
  <div class="mapbox rv" id="mapbox">${netMap()}<div class="map-hud"><div class="mono" style="color:var(--gold)">The network today</div><b class="gold-text">${P.length}</b> <span style="color:var(--mute);font-size:14px">profiles</span><div class="map-top">${topCities().map(([c, n]) => `<a href="#/find?city=${encodeURIComponent(c)}"><span>${esc(c)}</span><b>${n}</b></a>`).join("")}</div></div></div></div></section>

<section class="sec light"><div class="wrap"><div class="sec-head"><div><span class="kicker">HBCU businesses</span><h2 class="h2">Support the Businesses <span class="it">Within Our Community</span></h2></div><p class="lede">When we invest in one another's success, we strengthen the possibilities available to our entire community.</p></div>
  <div class="biz">${biz.map(HA.bizCard).join("")}<a class="bz bz-add" href="#/join"><b>Own a business?</b><span>Build your free profile, then add your business for review.</span></a></div><div class="hero-ctas"><a class="btn btn-dark" href="#/businesses">Browse HBCU businesses ${I.arrow}</a></div></div></section>

<section class="sec"><div class="wrap"><div class="sec-head"><div><span class="kicker">Sponsors &amp; community partners</span><h2 class="h2">Investing in Excellence. <span class="it">Advancing Opportunity.</span></h2></div><a class="btn btn-ghost" href="#/partners">Become a partner</a></div>${sponsorWall()}</div></section>

<section class="sec tband"><div class="wrap"><div class="sec-head"><div><span class="kicker">National Networking Tour</span><h2 class="h2">We're Bringing the HBCU Community Together, <span class="it">One City at a Time</span></h2></div><p class="lede">Join us as we celebrate accomplishments, establish meaningful connections and build a stronger professional network rooted in the HBCU experience.</p></div>
  <div class="stops">${D.tour.map(F_.stopCard).join("")}</div><p class="note">Proposed cities for the inaugural tour, with more to be announced. Dates and venues will be posted once confirmed.</p>
  <div class="hero-ctas"><a class="btn btn-gold" href="#/tour">Explore the National Tour ${I.arrow}</a><a class="btn btn-ghost" href="#/tour?go=cities">Find Your City</a><button class="btn btn-ghost" data-ask-form="tour_notify">Receive Tour Announcements</button></div></div></section>

<section class="sec light" id="membership"><div class="wrap"><div class="sec-head"><div><span class="kicker">Membership</span><h2 class="h2">Your Accomplishments <span class="it">Deserve to Be Seen</span></h2></div><p class="lede">Joining is free. Premium adds visibility for your profile, your business and your services.</p></div>${F_.plans()}</div></section>

${stories.length ? `<section class="sec"><div class="wrap"><div class="sec-head"><div><span class="kicker">In the news</span><h2 class="h2">Our Stories <span class="it">Deserve to Be Told</span></h2></div></div><div class="stories">${stories.map(f => `<a href="${esc(safeUrl(f.url))}" target="_blank" rel="noopener" class="rv">${av(f.p, 64)}<span class="mono">${esc(f.outlet || "Feature")}</span><b>${esc(f.title)}</b><small>${esc(f.p.name)}</small></a>`).join("")}</div></div></section>` : ""}

<section class="cta"><div class="wrap"><span class="kicker">Find. Connect. Network. Support. Celebrate.</span><h2 class="h1">Our Stories. Our Connections. <span class="it gold-text">Our Collective Legacy.</span></h2>
  <div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap"><a class="btn btn-gold" href="#/join">Join the Network ${I.arrow}</a><a class="btn btn-ghost" href="#/nominate">Nominate an Achiever</a></div></div></section>`;
}
const sponsorWall = () => `<div class="logos"><a class="logo-link" href="https://voteinfluencers.com" target="_blank" rel="noopener" aria-label="Vote Influencers website">Presented by<br><b style="color:var(--cream);font-size:15px">Vote Influencers</b><span class="logo-go">voteinfluencers.com ↗</span></a>${X().D.sponsors.map(s => `<a class="logo-link" href="${esc(safeUrl(s.url) || "#/partners")}" target="_blank" rel="noopener sponsored">${s.logo ? `<img src="${esc(s.logo)}" alt="${esc(s.name)}" loading="lazy">` : `<b>${esc(s.name)}</b>`}<span class="logo-go">${esc(s.level || "Sponsor")}</span></a>`).join("")}<a class="logo-link" href="#/partners"><b>Your organization here</b><span class="logo-go">Partner with us</span></a></div>`;

function heroCard(p, cls) {
  return `<a class="pcard ${cls}" href="#/p/${p.slug}">
    <div class="ph"><img class="phimg" src="${p.photo}" alt="" loading="lazy">${HA.I ? HA.I.dot(p) : ""}</div>
    <div class="bd"><div class="nm">${esc(p.name)} ${seal()}</div><div class="hd">${esc(p.headline)}</div>
    <div class="meta">${badgeLine(p)}${p.school ? `<span class="tag">${esc(p.school)}</span>` : ""}${p.mentor ? `<span class="tag ok">Open to mentor</span>` : ""}</div></div></a>`;
}

/* deterministic decorative code */
function qr(seed) {
  let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const n = 11; let r = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const corner = (x < 3 && y < 3) || (x > n - 4 && y < 3) || (x < 3 && y > n - 4);
    h = (h * 1103515245 + 12345) >>> 0;
    if (corner ? !(x % (n - 1) === 1 || y % (n - 1) === 1) || (x === 1 && y === 1) : (h >> 16) & 1) r += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  return `<svg viewBox="0 0 ${n} ${n}" fill="#1a1206" shape-rendering="crispEdges" style="width:100%;height:100%">${r}</svg>`;
}

const topCities = () => Object.entries(P.reduce((a, p) => { const l = loc(p); if (p.city) a[l] = (a[l] || 0) + 1; return a; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 5);
/* network constellation map (approx. lon/lat projection) */
function netMap(custom) {
  const cities = custom ? custom.map(c => [c.name, c.lng, c.lat, c.href]) : [["Washington, DC", -77.04, 38.9], ["Atlanta, GA", -84.39, 33.75], ["Charlotte, NC", -80.84, 35.23], ["Nashville, TN", -86.78, 36.16],
    ["Houston, TX", -95.37, 29.76], ["Columbia, SC", -81.03, 34.0], ["New York, NY", -74.0, 40.71], ["Tampa, FL", -82.46, 27.95], ["Jackson, MS", -90.18, 32.3],
    ["Greensboro, NC", -79.79, 36.07], ["Spartanburg, SC", -81.93, 34.95], ["Miami, FL", -80.19, 25.76], ["New Orleans, LA", -90.07, 29.95], ["Baltimore, MD", -76.61, 39.29],
    ["Chicago, IL", -87.63, 41.88], ["Los Angeles, CA", -118.24, 34.05], ["Dallas, TX", -96.8, 32.78], ["Detroit, MI", -83.05, 42.33], ["Memphis, TN", -90.05, 35.15],
    ["Birmingham, AL", -86.8, 33.52], ["Richmond, VA", -77.44, 37.54], ["Tallahassee, FL", -84.28, 30.44], ["Baton Rouge, LA", -91.19, 30.45], ["St. Louis, MO", -90.2, 38.63],
    ["Philadelphia, PA", -75.16, 39.95], ["Oakland, CA", -122.27, 37.8], ["Denver, CO", -104.99, 39.74], ["Seattle, WA", -122.33, 47.6], ["Phoenix, AZ", -112.07, 33.45], ["Columbus, OH", -82.99, 39.96]];
  const X = lon => ((lon + 125) / 58) * 1000, Y = lat => ((49.5 - lat) / 25) * 500;
  const count = c => custom ? 1 : P.filter(p => c.startsWith(p.city || "~")).length;
  const hub = cities[0];
  let arcs = "", dots = "";
  cities.forEach((c, i) => {
    const x = X(c[1]), y = Y(c[2]), n = count(c[0]);
    if (i) { const mx = (X(hub[1]) + x) / 2, my = Math.min(Y(hub[2]), y) - 60; arcs += `<path d="M${X(hub[1])},${Y(hub[2])} Q${mx},${my} ${x},${y}" class="arc" style="animation-delay:${i * .17}s"/>`; }
    dots += `<g class="city" data-city="${c[0]}"${c[3] ? ` data-href="${c[3]}"` : ""}><circle cx="${x}" cy="${y}" r="${n ? 5 + n * 1.6 : 3}" class="${n ? "hot" : ""}"/>${n ? `<circle cx="${x}" cy="${y}" r="${12 + n * 2}" class="halo"/>` : ""}<text x="${x + 10}" y="${y - 10}">${c[0]}${n && !custom ? ` · ${n}` : ""}</text></g>`;
  });
  const US = [[-124.7,48.4],[-123,49],[-95,49],[-89.5,48],[-84.5,46.5],[-82.5,45.5],[-82.4,43],[-79,43.3],[-76,44],[-75,45],[-71.5,45],[-70,47.4],[-67.8,47],[-67,44.8],[-70.5,43],[-70.7,42],[-70,41.6],[-72,41],[-74,40.5],[-74.2,39.6],[-75.5,38.5],[-76,37],[-75.6,35.5],[-76.6,34.6],[-78.5,33.8],[-80.8,32],[-81.5,30.7],[-80.5,28.5],[-80,26.7],[-80.4,25.2],[-81.3,25.5],[-82.5,27.5],[-82.8,29],[-84,30],[-85.4,29.7],[-87.5,30.3],[-89.5,30.2],[-89.4,29],[-91,29.3],[-93.8,29.7],[-95,29.3],[-97.2,27.6],[-97.2,26],[-99,26.5],[-100.3,28.2],[-101.4,29.8],[-103,29],[-104.5,29.7],[-106.5,31.8],[-108.2,31.8],[-111,31.3],[-114.8,32.5],[-117.1,32.5],[-118.5,34],[-120.6,34.6],[-121.9,36.6],[-122.5,37.8],[-123.8,39.8],[-124.2,42],[-124.1,46]].map(([lo, la]) => [X(lo), Y(la)]);
  const inside = (x, y) => { let c = false; for (let i = 0, j = US.length - 1; i < US.length; j = i++) { const [xi, yi] = US[i], [xj, yj] = US[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  let grid = "";
  for (let x = 0; x <= 1000; x += 11) for (let y = 0; y <= 500; y += 11) if (inside(x, y)) grid += `<circle cx="${x}" cy="${y}" r="2.1"/>`;
  return `<svg viewBox="-20 -20 1040 540" preserveAspectRatio="xMidYMid meet"><g class="grid">${grid}</g><g>${arcs}</g>${dots}</svg>`;
}

const SYN = { accountant: ["account", "cpa", "financ"], financial: ["financ", "account", "bank"], physician: ["dr.", "medicine", "physician"], veteran: ["military", "veteran", "army", "navy", "air force"], educator: ["education", "teacher", "principal", "professor"], nurse: ["nurse", "rn"], realtor: ["real estate", "realtor"], attorney: ["attorney", "law", "legal", "esq"], lawyer: ["attorney", "law", "legal", "esq"], doctor: ["dr.", "medicine", "health", "physician"], nurse: ["nurse", "rn", "health"], engineer: ["engineer", "technology"], teacher: ["education", "teacher", "principal"], pastor: ["pastor", "ministry", "faith", "rev"], entrepreneur: ["founder", "owner", "entrepreneur", "business"], owner: ["owner", "founder", "business"], dc: ["washington", "dc"] };
const SPARK = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2l1.9 6.1L20 10l-6.1 1.9L12 18l-1.9-6.1L4 10l6.1-1.9z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" opacity=".7"/></svg>`;
/* ---------- SMART SEARCH (instant, in the browser) ---------- */
const STATES = { alabama: "AL", alaska: "AK", arizona: "AZ", arkansas: "AR", california: "CA", colorado: "CO", connecticut: "CT", delaware: "DE", florida: "FL", georgia: "GA", hawaii: "HI", idaho: "ID", illinois: "IL", indiana: "IN", iowa: "IA", kansas: "KS", kentucky: "KY", louisiana: "LA", maine: "ME", maryland: "MD", massachusetts: "MA", michigan: "MI", minnesota: "MN", mississippi: "MS", missouri: "MO", montana: "MT", nebraska: "NE", nevada: "NV", "new hampshire": "NH", "new jersey": "NJ", "new mexico": "NM", "new york": "NY", "north carolina": "NC", "north dakota": "ND", ohio: "OH", oklahoma: "OK", oregon: "OR", pennsylvania: "PA", "rhode island": "RI", "south carolina": "SC", "south dakota": "SD", tennessee: "TN", texas: "TX", utah: "UT", vermont: "VT", virginia: "VA", washington: "WA", "west virginia": "WV", wisconsin: "WI", wyoming: "WY" };
const SCH_ALIAS = { famu: "Florida A&M", "a&t": "North Carolina A&T", ncat: "North Carolina A&T", aggies: "North Carolina A&T", tsu: "Tennessee State", jsu: "Jackson State", nccu: "North Carolina Central", pvamu: "Prairie View", "prairie view": "Prairie View", wssu: "Winston-Salem", aamu: "Alabama A&M", uapb: "Arkansas at Pine Bluff", udc: "District of Columbia", mecca: "Howard", "the mecca": "Howard", smc: "Spelman", jcsu: "Johnson C. Smith", vsu: "Virginia State", nsu: "Norfolk State", ecsu: "Elizabeth City", bcu: "Bethune-Cookman", "bethune cookman": "Bethune-Cookman" };
const STOP = new Set("a an and are as at by can do find for from get grad grads graduate graduates alumni alum alumnus who whom with in is it i im i'm me my near of on or people person show some someone somebody that the their them there to went who's work works working worked achiever achievers hbcu looking need want which into".split(" "));
const FLAG = { who: /\b(founding 1,?000|who's who)\b/, speaking: /\b(speaker|speakers|available to speak)\b/, mentor: /\bmentor(s|ing|ship)?\b/, honoree: /\b(honoree|honorees|honored|award(s|ed)?|winner|winners)\b/, biz: /\b(business owner|owns? a business|founder|founders|entrepreneur|entrepreneurs|ceo|own(s|er|ers)? (a|their) )/ };
const schoolKeys = () => HA._sk || (HA._sk = (() => {
  const m = new Map(), add = (k, s) => { if (k && s) { k = k.toLowerCase(); m.has(k) ? m.get(k).includes(s) || m.get(k).push(s) : m.set(k, [s]); } };
  HA.schools.forEach(s => { const n = s.name.toLowerCase(), short = n.replace(/ (university|college|state university)$/, "").replace(/^university of the /, ""); add(n, s); if (short !== n && short.length > 4) add(short, s); [...(s.aliases || []), ...(s.former_names || [])].forEach(a => add(a, s)); });
  Object.entries(SCH_ALIAS).forEach(([k, v]) => m.has(k) || add(k, HA.schools.find(s => s.name.includes(v))));
  return [...m].sort((a, b) => b[0].length - a[0].length);
})());
const hasWord = (txt, w) => new RegExp(`(^|[^a-z0-9&])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^a-z0-9&])`).test(txt);
function smartParse(raw) {
  let t = " " + raw.toLowerCase().replace(/[’']/g, "'").replace(/[?!,]/g, " ") + " ";
  const f = { schools: [], years: [], decade: "", st: "", city: "", flags: {} };
  for (const [k, ss] of schoolKeys()) if (hasWord(t, k)) { ss.forEach(s => f.schools.includes(s) || f.schools.push(s)); t = t.replace(k, " "); }
  t = t.replace(/\b(class of |c\/o |')?(19[4-9]\d|20[0-3]\d)\b/g, (m, a, y) => (f.years.push(+y), " "));
  t = t.replace(/(class of |\s)'(\d\d)\b/g, (m, a, y) => (f.years.push(+y > 40 ? 1900 + +y : 2000 + +y), " "));
  t = t.replace(/\b(19|')?([4-9]0|[0-2]0)'?s\b/g, (m, c, d) => (f.decade = (+d >= 40 ? "19" : "20") + d, " "));
  for (const [k, re] of Object.entries(FLAG)) if (re.test(t)) { f.flags[k] = 1; t = t.replace(re, " "); }
  for (const [n, ab] of Object.entries(STATES).sort((a, b) => b[0].length - a[0].length)) if (hasWord(t, n) && !(n === "washington" && /washington,? ?d\.?c/.test(t))) { f.st = ab; t = t.replace(n, " "); break; }
  if (/\b(d\.?c\.?|dmv|washington,? ?d\.?c\.?)\b/.test(t)) { f.city = "washington"; t = t.replace(/\b(washington,? ?d\.?c\.?|d\.?c\.?|dmv)\b/, " "); }
  if (!f.city) { const cities = [...new Set(P.map(p => (p.city || "").toLowerCase()).filter(c => c.length > 3))].sort((a, b) => b.length - a.length); const c = cities.find(c => hasWord(t, c)); if (c) { f.city = c; t = t.replace(c, " "); } }
  if (!f.st) { const m = t.match(/\b([a-z]{2})\b/g)?.find(x => Object.values(STATES).includes(x.toUpperCase()) && !["in", "me", "or", "hi", "ok", "oh", "pa", "la", "co", "de", "id", "ma", "mo", "al", "ne"].includes(x)); if (m) { f.st = m.toUpperCase(); t = t.replace(m, " "); } }
  f.words = t.split(/\s+/).filter(w => w.length > 1 && !STOP.has(w)).map(w => w.replace(/'s$/, "").replace(/(?<=[a-z]{3})s$/, ""));
  return f;
}
const facets = f => f.schools.length + (f.years.length ? 1 : 0) + (f.decade ? 1 : 0) + (f.st ? 1 : 0) + (f.city ? 1 : 0) + Object.keys(f.flags).length;
function smartScore(p, f, soft) {
  const name = p.name.toLowerCase(), hay = [p.headline, p.credentials, p.employer, p.degree, p.services, (p.cats || []).join(" "), p.school, p.city, p.st, p.cat, p.business, p.level, p.greek, p.about, (p.skills || []).map(s => s[0]).join(" "), (p.honors || []).join(" ")].join(" ").toLowerCase();
  const y = yearOf(p), checks = [
    f.schools.length && f.schools.some(s => attended(p, s)),
    f.years.length && f.years.includes(y),
    f.decade && y && String(y).slice(0, 3) === f.decade.slice(0, 3),
    f.st && (p.st || "").toUpperCase() === f.st,
    f.city && ((p.city || "").toLowerCase().includes(f.city) || (f.city === "washington" && /^d\.?c\.?$/i.test(p.st || ""))),
    f.flags.who && !!(p.whosWho || []).length, f.flags.speaking && !!p.speaking, f.flags.mentor && !!p.mentor, f.flags.honoree && !!p.honoree,
    f.flags.biz && (!!p.business || /founder|owner|\bceo\b/i.test(p.headline || ""))];
  const asked = [f.schools.length, f.years.length, f.decade, f.st, f.city, f.flags.who, f.flags.speaking, f.flags.mentor, f.flags.honoree, f.flags.biz].map(Boolean);
  let hard = 0, miss = 0;
  asked.forEach((a, i) => { if (a) checks[i] ? hard++ : miss++; });
  let w = 0;
  for (const x of f.words) { if (name.includes(x)) w += 3; else if ((SYN[x] || [x]).some(z => hay.includes(z))) w += 1; }
  if (soft) return hard * 2 + w || -1;
  if (miss || (f.words.length && !w)) return -1;
  return 1 + hard + w;
}
function smartSearch(q, pool = P) {
  const f = smartParse(q), rank = soft => pool.map(p => [p, smartScore(p, f, soft)]).filter(x => x[1] >= 0).sort((a, b) => b[1] - a[1] || (b[0].real - a[0].real) || (b[0].honoree ? 1 : 0) - (a[0].honoree ? 1 : 0)).map(x => x[0]);
  let res = rank(false), close = false;
  if (!res.length) { res = rank(true).slice(0, 12); close = res.length > 0; }
  return { f, res, close };
}
const looksLikeQuestion = q => q.trim().split(/\s+/).length >= 3;

/* ---------- ASK THE YEARBOOK (Claude, via Supabase Edge Function) ---------- */
let askSeq = 0;
async function askYearbook(q) {
  const key = "ask:" + q.toLowerCase().trim();
  try { const c = JSON.parse(sessionStorage.getItem(key) || "null"); if (c) return c; } catch (e) { }
  if (!HA.sb) throw new Error("offline");
  const { data, error } = await HA.sb.functions.invoke("ask-yearbook", { body: { q } });
  if (error) { let code = ""; try { code = (await error.context.json()).error; } catch (e) { } throw new Error(code || "ai_unavailable"); }
  try { sessionStorage.setItem(key, JSON.stringify(data)); } catch (e) { }
  return data;
}
async function runAsk(q) {
  const box = $("#askBox"); if (!box || !q.trim()) return;
  const seq = ++askSeq;
  box.className = "ask-box loading";
  box.innerHTML = `<div class="ask-top"><span class="ask-mark">${SPARK}</span><div><span class="kicker">Ask the Yearbook</span><p class="ask-q">“${esc(q)}”</p></div></div>
    <p class="ask-sum"><span class="ask-dots"><i></i><i></i><i></i></span> Reading every profile for you…</p><div class="grid-cards">${"<div class='ask-skel'></div>".repeat(3)}</div>`;
  try {
    const r = await askYearbook(q);
    if (seq !== askSeq) return;
    const hitsAI = (r.matches || []).map(m => [bySlug[m.slug], m.why]).filter(x => x[0]);
    box.className = "ask-box";
    box.innerHTML = `<div class="ask-top"><span class="ask-mark">${SPARK}</span><div><span class="kicker">Ask the Yearbook</span><p class="ask-q">“${esc(q)}”</p></div><button class="ask-x" aria-label="Close">×</button></div>
      <p class="ask-sum">${esc(r.summary || "")}</p>
      ${hitsAI.length ? `<div class="grid-cards ask-grid">${hitsAI.map(([p, why]) => `<div class="ask-hit"><p class="ask-why">${esc(why)}</p>${yCard(p)}</div>`).join("")}</div>` : ""}
      ${(r.suggestions || []).length ? `<div class="ask-sugs"><span>Try</span>${r.suggestions.map(s => `<button data-ask="${esc(s)}">${esc(s)}</button>`).join("")}</div>` : ""}`;
    $(".ask-x", box).addEventListener("click", () => { box.className = "ask-box"; box.innerHTML = ""; });
    $$("[data-ask]", box).forEach(b => b.addEventListener("click", () => { const v = b.dataset.ask; $("#fQ").value = F.q = v; runFilter(); runAsk(v); }));
  } catch (e) {
    if (seq !== askSeq) return;
    if (e.message === "not_configured" || e.message === "offline") { HA.askOff = 1; $$(".ask-btn,#askNow").forEach(b => b.remove()); }
    box.className = "ask-box"; box.innerHTML = e.message === "slow_down" ? `<p class="ask-sum">That's a lot of questions at once. Give it a minute, the instant matches are below.</p>` : "";
  }
}

/* ---------- FIND AN ACHIEVER: the national directory ---------- */
const F0 = { q: "", school: "", city: "", st: "", metro: "", zip: "", miles: "25", cat: "", title: "", employer: "", level: "", year: "", decade: "", degree: "", interest: "", recyear: "", service: "", mentor: false, speaking: false, biz: false, honoree: false, who: false, premium: false, sort: "" };
const F = { ...F0, view: "grid" }; let origin = null, shown = 36;
const INTERESTS = ["Networking", "Collaboration", "Mentoring others", "Finding a mentor", "Hiring", "Job opportunities", "Investing", "Board service", "Volunteering", "Speaking"];
HA.interests = INTERESTS;
const TG = [["mentor", "Open to mentoring"], ["speaking", "Available to speak"], ["biz", "Business owners"], ["honoree", "Award recipients"], ["who", "Who's Who honorees"], ["premium", "Premium members"]];
function vFind(params) {
  Object.assign(F, F0, { ask: params.get("ask") === "1", near: params.get("near") === "1", area: params.get("area") === "1" }); origin = null; shown = 36;
  Object.keys(F0).forEach(k => { if (params.has(k)) F[k] = typeof F0[k] === "boolean" ? params.get(k) === "1" : params.get(k); });
  F.cat = HA.catName(F.cat); if (F.school && !HA.schools.some(s => s.name === F.school)) F.school = (schoolOf(F.school) || {}).name || F.school;
  const opt = (arr, sel, all) => `<option value="">${all}</option>` + arr.map(v => { const [k, t] = Array.isArray(v) ? v : [v, v]; return `<option value="${esc(k)}"${String(k) === String(sel) ? " selected" : ""}>${esc(t)}</option>`; }).join("");
  const sel = (k, all, list) => `<select class="field" data-f="${k}" aria-label="${esc(all)}">${opt(list, F[k], all)}</select>`, inp = (k, ph, x = "") => `<input class="field" data-f="${k}" placeholder="${ph}" aria-label="${ph}" value="${esc(F[k])}" ${x}>`;
  const recs = [...new Set(P.flatMap(p => X().awardsOf(p).map(a => a.year).concat(p.whosWho || [])))].filter(y => +y).sort((a, b) => b - a);
  const more = F.title || F.employer || F.year || F.decade || F.degree || F.interest || F.recyear || F.service || F.level;
  return `
<section class="phead"><div class="wrap"><span class="kicker">National Professional Directory</span><h1 class="h1">Find Your People. <span class="it gold-text">Expand Your Possibilities.</span></h1>
  <p class="lede">Whether you are searching for a physician, attorney, educator, financial professional, business partner, mentor or fellow graduate, the next meaningful professional relationship may begin with a simple introduction.</p></div></section>
<section style="padding-bottom:120px"><div class="wrap dir">
  <aside class="filters" id="filters"><details ${innerWidth > 1000 || F.area || F.near ? "open" : ""}><summary>Filters</summary>
    <h5>HBCU</h5>${sel("school", "All HBCUs", HA.schools.map(s => s.name))}
    <h5>Profession</h5>${sel("cat", "All professions", HA.categories)}
    <h5>Location</h5>${inp("city", "City", 'list="cityL"')}<datalist id="cityL">${[...new Set(P.map(loc).filter(Boolean))].sort().map(c => `<option value="${esc(c)}">`).join("")}</datalist>
    <div class="f2">${sel("st", "State", [...new Set([...Object.values(STATES), "DC", "VI"])].sort())}${sel("metro", "Metro area", HA.metros.map(m => m[0]))}</div>
    <div class="f2">${inp("zip", "ZIP code", 'inputmode="numeric" maxlength="5"')}${sel("miles", "Distance", [["10", "10 miles"], ["25", "25 miles"], ["50", "50 miles"], ["100", "100 miles"]])}</div>
    <button class="linkbtn" id="nearMe" type="button">Use my location</button><p class="note" id="geoMsg" role="status"></p>
    <details class="moref" ${more ? "open" : ""}><summary>More filters</summary>
      ${inp("title", "Job title")}${inp("employer", "Employer or business name")}${inp("service", "Service offered")}${sel("level", "Any career level", HA.levels)}
      <div class="f2">${inp("year", "Class year", 'inputmode="numeric" maxlength="4"')}${sel("decade", "Decade", ["1950s", "1960s", "1970s", "1980s", "1990s", "2000s", "2010s", "2020s"])}</div>
      ${inp("degree", "Degree or area of study")}${sel("interest", "Networking interest", INTERESTS)}${sel("recyear", "Recognition year", recs)}</details>
    ${TG.map(([k, t]) => `<label class="toggle">${t}<input type="checkbox" data-f="${k}" ${F[k] ? "checked" : ""}><i></i></label>`).join("")}
    <button class="btn btn-ghost btn-sm" id="fClear" style="width:100%;justify-content:center;margin-top:14px">Clear filters</button></details></aside>
  <div>
    <div class="dir-top"><form class="search" id="dirSearch" role="search">${I.search}<input id="fQ" value="${esc(F.q)}" placeholder="Name, profession, school or city" aria-label="Search achievers" enterkeyhint="search" autocomplete="off">${HA.askOff ? "" : `<button class="btn btn-gold btn-sm ask-btn" type="submit" title="Ask the Yearbook (AI)">${SPARK}<span>Ask</span></button>`}</form>
      <div class="view-tg"><button data-view="grid" class="${F.view === "grid" ? "on" : ""}">Cards</button><button data-view="list" class="${F.view === "list" ? "on" : ""}">List</button></div></div>
    <div id="askBox" class="ask-box"></div>
    <div class="row-between dir-sort"><div class="count" id="count" role="status"></div><label>Sort by <select class="field" data-f="sort">${opt([["az", "Alphabetical"], ["new", "Recently added"], ["distance", "Distance"], ["official", "Official recognition"]], F.sort, "Best match")}</select></label></div>
    <div id="results"></div><div id="moreBox"></div>
  </div></div></section>`;
}
const lastName = p => p.name.replace(/,.*$/, "").trim().split(/\s+/).filter(w => !/^(Jr|Sr|I{1,3}|IV)\.?$/i.test(w)).pop();
const byName = (a, b) => lastName(a).localeCompare(lastName(b)) || a.name.localeCompare(b.name);
const has = (t, q) => String(t || "").toLowerCase().includes(q.trim().toLowerCase());
const attended = (p, s) => schoolOf(p.school) === s || (p.otherSchools || []).some(n => schoolOf(n) === s);
function runFilter() {
  const m = HA.metros.find(x => x[0] === F.metro), sc = F.school && HA.schools.find(s => s.name === F.school), dist = (p, o) => p.lat && o ? X().milesFrom(p, o) : 1e9;
  const pool = P.filter(p => (!F.school || (sc ? attended(p, sc) : p.school === F.school)) && (!F.city || has(loc(p), F.city)) && (!F.st || (p.st || "").replace(/\./g, "").toUpperCase() === F.st)
    && (!m || dist(p, { lat: m[1], lng: m[2] }) <= 50) && (!origin || dist(p, origin) <= +F.miles) && (!F.cat || (p.cats || [p.cat]).includes(F.cat)) && (!F.level || p.level === F.level)
    && (!F.title || has(p.headline, F.title)) && (!F.employer || has([p.employer, p.business, p.headline].join(" "), F.employer)) && (!F.service || has([p.services, p.business].join(" "), F.service))
    && (!F.year || p.cls === F.year) && (!F.decade || String(p.cls || "").slice(0, 3) === F.decade.slice(0, 3)) && (!F.degree || has([p.degree, ...(p.legacy || []).map(l => l.join(" "))].join(" "), F.degree))
    && (!F.interest || (p.interests || []).includes(F.interest)) && (!F.recyear || X().awardsOf(p).some(a => String(a.year) === F.recyear) || (p.whosWho || []).some(y => String(y) === F.recyear))
    && (!F.mentor || p.mentor) && (!F.speaking || p.speaking) && (!F.biz || p.business) && (!F.honoree || p.honoree) && (!F.who || (p.whosWho || []).length) && (!F.premium || p.premium));
  const sm = F.q.trim() ? smartSearch(F.q, pool) : null; let res = sm ? sm.res : pool.sort(byName);
  // Paid members lead only among people who already match everything asked for; other sorts ignore payment entirely
  if (!F.sort && !(sm && sm.close)) res = [...res.filter(p => p.premium).sort((a, b) => X().premiumRank(a) - X().premiumRank(b)), ...res.filter(p => !p.premium)];
  if (F.sort === "az") res = [...res].sort(byName);
  if (F.sort === "new") res = [...res].sort((a, b) => String(b.published || "").localeCompare(String(a.published || "")));
  const from = origin || (m && { lat: m[1], lng: m[2] }); if (F.sort === "distance" && from) res = [...res].sort((a, b) => dist(a, from) - dist(b, from));
  if (F.sort === "official") res = [...res].sort((a, b) => (((b.whosWho || []).length ? 1 : 0) + (b.honoree ? 1 : 0)) - (((a.whosWho || []).length ? 1 : 0) + (a.honoree ? 1 : 0)) || byName(a, b));
  const paid = !F.sort && res[0] && res[0].premium;
  $("#count").innerHTML = `${sm && sm.close ? "No exact match. <b>" + res.length + "</b> closest" : `<b>${res.length}</b> achiever${res.length === 1 ? "" : "s"} found`}${paid ? ` <a class="paid" href="#/premium">Premium members appear first (paid placement)</a>` : ""}${F.sort === "distance" && !from ? " · Add a ZIP code, metro or your location to sort by distance" : ""}${F.q.trim() && looksLikeQuestion(F.q) && !HA.askOff ? ` <button class="ask-inline" id="askNow">${SPARK} Ask the Yearbook instead</button>` : ""}`;
  $("#askNow") && $("#askNow").addEventListener("click", () => runAsk(F.q));
  HA.act && HA.act.searched && HA.act.searched(res, F);
  $("#results").className = F.view === "list" ? "list-rows" : "grid-cards"; const vis = res.slice(0, shown);
  $("#results").innerHTML = vis.map(yCard).join("") || `<div class="empty"><div class="h3" style="color:var(--cream)">No achievers match yet.</div><p style="margin-top:8px">Try removing a filter, or <a href="#/nominate" style="color:var(--gold-2)">nominate someone who belongs here</a>.</p></div>`;
  $("#moreBox").innerHTML = res.length > shown ? `<button class="btn btn-ghost" id="moreR">Show more</button>` : ""; $("#moreR") && ($("#moreR").onclick = () => { shown += 36; runFilter(); });
  if (!F.sort) X().impressions(vis.filter(p => p.premium).map(p => p.id), F.school ? "school" : F.city || F.st || F.metro || origin ? "city" : F.cat ? "category" : "directory");
  const u = new URLSearchParams(); Object.keys(F0).forEach(k => { if (F[k] && F[k] !== F0[k]) u.set(k, F[k] === true ? "1" : F[k]); }); history.replaceState(null, "", "#/find" + (String(u) ? "?" + u : ""));
}
function bindFind() {
  const msg = t => { const e = $("#geoMsg"); if (e) e.textContent = t; };
  const zip = async () => { if (!/^\d{5}$/.test(F.zip)) { origin = null; msg(F.zip ? "Enter a 5-digit ZIP code" : ""); return runFilter(); } const z = F.zip; try { const o = await X().geo.zip(z); if (F.zip !== z || !$("#geoMsg")) return; origin = o; msg(`Within ${F.miles} miles of ${o.label}`); } catch (e) { origin = null; msg(e.message); } $("#results") && runFilter(); };
  const near = () => { if (!navigator.geolocation) return msg("Your browser can't share a location. Try a ZIP code."); msg("Asking your browser for your location…"); navigator.geolocation.getCurrentPosition(g => { if (!$("#geoMsg")) return; origin = { lat: g.coords.latitude, lng: g.coords.longitude }; F.zip = ""; $('[data-f="zip"]').value = ""; msg(`Within ${F.miles} miles of you. Your location stays on this device.`); runFilter(); }, () => msg("Location is off. Try a ZIP code or city instead."), { timeout: 10000 }); };
  $$("#filters [data-f], .dir-sort [data-f]").forEach(i => i.addEventListener(i.tagName === "SELECT" || i.type === "checkbox" ? "change" : "input", () => { const k = i.dataset.f; F[k] = i.type === "checkbox" ? i.checked : i.value; shown = 36; if (k === "zip") return zip(); if (k === "miles") { F.miles = F.miles || "25"; if (origin) msg(`Within ${F.miles} miles`); } runFilter(); }));
  $("#nearMe").onclick = near;
  $("#fQ").addEventListener("input", e => { F.q = e.target.value; shown = 36; runFilter(); });
  $("#dirSearch").addEventListener("submit", e => { e.preventDefault(); $("#fQ").blur(); runAsk(F.q); });
  $("#fClear").addEventListener("click", () => { history.replaceState(null, "", "#/find"); route(); });
  $$("[data-view]").forEach(b => b.addEventListener("click", () => { F.view = b.dataset.view; $$("[data-view]").forEach(x => x.classList.toggle("on", x === b)); runFilter(); }));
  runFilter(); if (F.zip) zip(); if (F.near) near(); if (F.area) $('[data-f="city"]').focus();
  if (F.ask && F.q.trim()) runAsk(F.q);
}

/* ---------- PROFILE ---------- */
const para = t => esc(t).split(/\n\s*\n/).map(x => `<p>${x}</p>`).join("");
function profileMore(p) {
  const box = (h, b) => b ? `<div class="panel about-p"><h3>${h}</h3>${b}</div>` : "", also = (p.otherSchools || []).filter(Boolean);
  return box("My HBCU Journey", p.school ? `<p>${[schoolLink(p), p.affiliation && esc(p.affiliation), p.degree && esc(p.degree)].filter(Boolean).join(" · ")}</p>${also.length ? `<p>Also attended ${also.map(esc).join(", ")}.</p>` : ""}${p.greek ? `<p>${esc(p.greek)}</p>` : ""}` : "")
    + box("Leadership &amp; Impact", p.memberships ? para(p.memberships) : "") + box("Business &amp; Professional Services", p.services ? para(p.services) : "")
    + box("Giving Back", [p.community && para(p.community), p.mentor && "<p>Open to mentoring students and early-career professionals.</p>", p.speaking && "<p>Available for speaking engagements.</p>"].filter(Boolean).join(""))
    + box("Connect With Me", (p.interests || []).length ? `<div class="skills">${p.interests.map(i => `<span class="skill">${esc(i)}</span>`).join("")}</div>` : "");
}
function vProfile(slug) {
  const p = bySlug[slug];
  if (!p) return `<section class="phead"><div class="wrap"><h1 class="h1">Profile not found.</h1><p class="lede"><a href="#/find" style="color:var(--gold-2)">Back to the directory</a></p></div></section>`;
  const [h1, h2] = p.tone || [345, 42];
  const yr = p.cls || (p.honoree ? String(p.honoree) : "HA");
  const about = p.about || (p.honoree
    ? `${p.name} was honored at the ${p.honoree === 2026 ? "3rd Annual " : ""}HBCU Achiever Awards in Washington, D.C.${p.honoree === 2026 ? " on September 17, 2026" : ""}, recognized as ${p.headline}. This honoree page is reserved: once claimed and verified, it becomes a full living-yearbook profile.`
    : `${p.name} is part of the HBCU family${p.school ? ` (${p.school})` : ""}, working in ${p.cat}.`);
  const legacy = p.legacy || [
    ...(p.school ? [["Campus", p.school, `${p.affiliation || "Affiliated"}${p.cls ? `, class of ${p.cls}` : ""}.`]] : []),
    ...(p.honoree ? [["Honored", `${p.honoree} HBCU Achiever Awards`, "Recognized on stage in Washington, D.C."]] : []),
    ["Now", p.headline, loc(p) || "Across the country."]
  ];
  const skills = p.skills || [];
  const signs = JSON.parse(localStorage.getItem("yb:" + slug) || "[]");
  const defaults = [];
  return `
<div class="cover" style="--h1:${h1};--h2:${h2}"><canvas id="coverCv"></canvas><div class="yr">${p.cls ? "’" + p.cls.slice(2) : esc(yr)}</div></div>
<section style="padding-bottom:110px"><div class="wrap">
  <div class="prof-head">
    ${HA.I ? HA.I.avatar(av(p, 184, true, true), p) : av(p, 184, true, true)}
    <div class="who">
      <div class="nm">${esc(p.name)} ${verified(p) ? seal() : ""}</div>
      <div class="hd">${esc(p.headline)}</div>
      <div class="meta">
        ${p.school ? `<span class="sch-link">${I.cap}${schoolLink(p)}</span>` : ""}
        ${loc(p) ? `<span>${I.pin}${esc(loc(p))}</span>` : ""}
        ${p.business ? `<span>${I.bag}${esc(p.business)}</span>` : ""}
        ${badgeLine(p)}${p.sample ? `<span class="sample-flag">Sample profile</span>` : ""}
      </div>
      ${HA.A ? HA.A.linksHTML(p) : ""}
      ${HA.I ? HA.I.button(p) : ""}
    </div>
    <div class="prof-acts">
      ${p.open === false ? "" : `<button class="btn btn-gold" data-connect="${p.slug}">${I.plus} Connect</button>`}
      <button class="btn btn-ghost" data-gate="message" data-slug="${p.slug}">${I.msg} Message</button>
      <button class="btn btn-ghost" data-share="${p.slug}" aria-label="Share profile">${I.share}</button>
      <button class="btn btn-ghost" data-pmore="${p.slug}" aria-label="Save, introduce, block or report">More</button>
    </div>
  </div>
  ${HA.bookletPageOf(p.slug) ? `<a class="bk-strip" href="#/booklet?page=${HA.bookletPageOf(p.slug)}"><img src="assets/booklet/2026/t${String(HA.bookletPageOf(p.slug)).padStart(2, "0")}.jpg" alt=""><span><b>Their page in the 2026 program</b><em>See ${esc(p.name.replace("Congresswoman ", "").replace(/,.*$/, ""))} as featured in the official HBCU Achiever Awards booklet.</em></span>${I.arrow}</a>` : ""}
  ${p.honoree && !p.claimed ? `<div class="claim"><div><b style="font:500 20px/1.2 var(--f-d)">Is this you, ${esc(p.name.split(" ").slice(p.name.startsWith("Dr.") || p.name.startsWith("Congresswoman") ? 1 : 0)[0])}?</b><div style="color:#ecc9d1;font-size:14px;margin-top:4px">Your honoree page is reserved. Claim it to add your photo, story and Legacy Line.</div></div><a class="btn btn-gold" href="#/join?claim=${p.slug}">Claim this profile</a></div>` : ""}
  <div class="prof-stats">
    ${p.honoree ? `<div><b>${p.honoree}</b><span>Award year</span></div>` : ""}
    ${(p.media || []).length && !skills.reduce((a, s) => a + s[1], 0) ? `<div><b>${p.media.length}</b><span>Photos</span></div>` : ""}
    ${(p.features || []).length ? `<div><b>${p.features.length}</b><span>Featured</span></div>` : ""}
    <div><b>${(p.honors || []).length + (p.honoree ? 1 : 0)}</b><span>Honors</span></div>
    ${signs.length ? `<div><b>${signs.length}</b><span>Yearbook signatures</span></div>` : ""}
    ${p.mentor ? `<div><b style="color:var(--ok)">Open</b><span>To mentoring</span></div>` : ""}
  </div>
  <div class="tabs" role="tablist">${[["Overview", 0], ...((p.media || []).length ? [["Photos", 4]] : []), ...((p.features || []).length ? [["Featured", 5]] : []), ["Legacy Line", 1], ["Honors", 2], ["Yearbook", 3]].map(([t, i]) => `<button class="${i ? "" : "on"}" data-tab="${i}">${t}</button>`).join("")}</div>
  <div class="prof-grid">
    <div>
      <div data-pane="0">
        ${HA.I ? HA.I.meet(p) : ""}
        ${HA.F.recognition(p)}
        <h2 class="h2 beyond">Beyond the Degree: <span class="it">A Lifetime of Achievement</span></h2>
        <div class="panel about-p"><h3>Professional Accomplishments</h3>${[about, p.accomplishments].filter(Boolean).join("\n\n").split(/\n\s*\n/).map(t => `<p>${esc(t.trim())}</p>`).join("")}</div>
        ${profileMore(p)}
        ${(p.media || []).length ? `<div class="panel"><div class="row-between"><h3>Photo story</h3>${p.media.length > 6 ? `<button class="linkbtn" data-tabgo="4">See all ${p.media.length} photos →</button>` : ""}</div>${HA.A.galleryHTML(p, 6)}</div>` : ""}
        ${(p.features || []).length ? `<div class="panel"><div class="row-between"><h3>Featured</h3>${p.features.length > 3 ? `<button class="linkbtn" data-tabgo="5">See all ${p.features.length} →</button>` : ""}</div>${HA.A.featHTML(p, 3)}</div>` : ""}
        <div class="panel"${(p.features || []).length || !(p.founder || p.honoree) ? " hidden" : ""}><h3>Featured</h3><div class="feat">
          ${p.founder ? `<div class="onstage${p.stage ? " tall" : ""}" style="position:relative;overflow:hidden"><img class="phimg" src="${p.stage || "assets/img/chris-mic.jpg"}" alt="" loading="lazy"><span class="tag" style="align-self:flex-start;background:rgba(10,8,9,.7);position:relative;z-index:3">On stage</span><b style="text-shadow:0 2px 12px #000;position:relative;z-index:3">${esc(p.stageCap || "Hosting the 3rd Annual HBCU Achiever Awards")}</b></div>` : ""}
          ${p.honoree ? `<div style="background:linear-gradient(180deg,rgba(10,8,9,.2),rgba(10,8,9,.9)),url(assets/img/${p.honoree === 2026 ? "presentation" : "stage"}.jpg) 50% 30%/cover"><span class="tag w" style="align-self:flex-start">Award</span><b>${p.honoree} HBCU Achiever Awards honoree</b></div>` : ""}
        </div></div>
        ${skills.length ? `<div class="panel"><h3>Endorsed for <span class="mono">Tap to endorse</span></h3><div class="skills">${skills.map(s => `<span class="skill">${esc(s[0])}<button data-endorse>${s[1] ? "+" + s[1] : "+"}</button></span>`).join("")}</div></div>` : ""}
      </div>
      <div data-pane="1" hidden><div class="panel"><h3>Legacy Line</h3><div class="timeline" data-lbset="${p.slug}">${legacy.map(l => { const ph = HA.A ? HA.A.photosFor(p, l, legacy) : [];
        return `<div class="tl"><span class="k">${esc(l[0])}</span><b>${esc(l[1])}</b><p>${esc(l[2])}</p>${ph.length ? `<div class="tl-ph">${ph.map(([m, i]) => `<button data-lb="${i}" aria-label="${esc(m.caption || "Photo")}"><img src="${esc(m.url)}" alt="" loading="lazy"></button>`).join("")}</div>` : ""}</div>`; }).join("")}</div></div></div>
      <div data-pane="4" hidden>${HA.A && (p.media || []).length ? HA.A.photosPane(p) : ""}</div>
      <div data-pane="5" hidden>${HA.A && (p.features || []).length ? `<div class="panel"><h3>Featured <span class="mono">${p.features.length} items</span></h3>${HA.A.featHTML(p)}</div>` : ""}</div>
      <div data-pane="2" hidden><div class="panel"><h3>Honors &amp; Recognitions</h3>${(p.honors || []).concat(p.honoree ? [`${p.honoree} HBCU Achiever Awards Honoree`] : []).map(h => `<div style="display:flex;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid var(--line)"><span style="width:42px;height:42px;border-radius:12px;display:grid;place-items:center;background:rgba(201,163,90,.12);color:var(--gold-2)">${I.star.replace("<svg", '<svg width="18" height="18"')}</span><b style="font-weight:600">${esc(h)}</b></div>`).join("") || `<p style="color:var(--mute)">No honors listed yet.</p>`}</div></div>
      <div data-pane="3" hidden><div class="panel"><h3>Sign the yearbook</h3>
        <div class="yb-sign"><textarea id="ybText" maxlength="160" placeholder="Leave ${esc(p.name.split(" ")[0])} a note…"></textarea><button class="btn btn-gold" id="ybBtn" style="height:auto">Sign</button></div>
        <div class="yb-wall" id="ybWall">${signs.concat(defaults).map((s, i) => `<div class="yb" style="--r:${s[2] ?? (i % 2 ? 1.2 : -1)}deg"><p>“${esc(s[0])}”</p><small>${esc(s[1])}</small></div>`).join("")}</div>
      </div></div>
    </div>
    <aside>
      <div class="panel"><h3>HBCU DNA</h3><div class="dna">
        ${p.school || !p.founder ? `<div><span>Institution</span><b>${esc(p.school || "Pending verification")}</b></div>` : `<div><span>Role</span><b>Co-founder, HBCU Achievers</b></div>`}
        <div><span>Affiliation</span><b>${esc(p.affiliation || (p.honoree ? "Honoree" : "—"))}</b></div>
        ${p.greek ? `<div><span>Organization</span><b>${esc(p.greek)}</b></div>` : ""}
        <div><span>Field</span><b>${esc(p.cat || "—")}</b></div>
        <div><span>Career level</span><b>${esc(p.level || "—")}</b></div>
      </div></div>
      ${p.mentor ? `<div class="panel"><div class="mentor"><span class="pulse"></span><div><b>Open to mentoring</b><div style="font-size:13px;color:var(--mute)">Students and early-career professionals can request a session.</div></div></div><button class="btn btn-ghost" data-gate="mentor" data-slug="${p.slug}" style="width:100%;justify-content:center;margin-top:14px">Request mentorship</button></div>` : ""}
      ${p.businessUrl || p.business ? `<div class="panel"><h3>Business</h3><div style="display:flex;gap:14px;align-items:center"><span class="bz"><span class="lg">${esc((p.business || "").split(" ").map(w => w[0]).join("").slice(0, 2))}</span></span><div><b>${esc(p.business)}</b>${p.businessUrl ? `<div><a href="${p.businessUrl}" target="_blank" rel="noopener" style="color:var(--gold-2);font-size:14px">Visit website ↗</a></div>` : ""}</div></div></div>` : ""}
      <div class="panel ac-panel"><h3>Achiever Card <span class="mono">${HA.A ? "Tap to flip" : ""}</span></h3>
        ${HA.A ? HA.A.cardHTML(p, { cls: "ac-side" }) : ""}
        <div class="ac-acts"><a class="btn btn-gold" href="#/card/${p.slug}">Open card</a><button class="btn btn-ghost" data-cardpng="card" data-slug="${p.slug}">Download</button></div>
        <button class="btn btn-ghost" data-share="${p.slug}" style="width:100%;justify-content:center;margin-top:10px">${I.share} Share profile link</button>
      </div>
      <div class="panel"><h3>Similar achievers</h3>${P.filter(x => x !== p && (x.cat === p.cat || (p.school && x.school === p.school))).slice(0, 4).map(x => `<a href="#/p/${x.slug}" style="display:flex;gap:12px;align-items:center;padding:9px 0">${av(x, 40)}<div style="min-width:0"><b style="font-size:14px">${esc(x.name)}</b><div style="font-size:12.5px;color:var(--mute);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px">${esc(x.headline)}</div></div></a>`).join("") || `<p style="color:var(--mute)">More coming soon.</p>`}</div>
    </aside>
  </div>
</div></section>`;
}
function bindProfile(slug) {
  $$("[data-tab]").forEach(b => b.addEventListener("click", () => {
    $$("[data-tab]").forEach(x => x.classList.toggle("on", x === b));
    $$("[data-pane]").forEach(x => x.hidden = x.dataset.pane !== b.dataset.tab);
  }));
  const btn = $("#ybBtn");
  btn && btn.addEventListener("click", () => {
    const t = $("#ybText").value.trim(); if (!t) return;
    if (HA.act && HA.act.sign && bySlug[slug].id) { HA.act.sign(bySlug[slug], t).then(ok => { if (ok) { $("#ybText").value = ""; } }); return; }
    const k = "yb:" + slug, arr = JSON.parse(localStorage.getItem(k) || "[]");
    arr.unshift([t, "You · just now", (Math.random() * 3 - 1.5).toFixed(1)]); localStorage.setItem(k, JSON.stringify(arr));
    $("#ybWall").insertAdjacentHTML("afterbegin", `<div class="yb" style="--r:${arr[0][2]}deg"><p>“${esc(t)}”</p><small>You · just now</small></div>`);
    $("#ybText").value = ""; toast("Signed. Your note is on their yearbook page.");
  });
  const cv = $("#coverCv"); if (cv) cleanup.push(constellation(cv, { n: 50, link: 130 }));
  HA.A && HA.A.bindCards(app);
  $$("[data-tabgo]").forEach(b => b.addEventListener("click", () => { $(`[data-tab="${b.dataset.tabgo}"]`)?.click(); $(".tabs")?.scrollIntoView({ behavior: "smooth", block: "start" }); }));
  HA.act && HA.act.profileOpened && HA.act.profileOpened(bySlug[slug]);
}

/* ---------- AWARDS ---------- */
function vAwards() {
  const h26 = P.filter(p => p.honoree === 2026), h25 = P.filter(p => p.honoree === 2025), h24 = P.filter(p => p.honoree === 2024);
  const hon = p => `<a class="hon rv" href="#/p/${p.slug}">${av(p, 88, true)}<div class="nm">${esc(p.name)}</div><div class="hd">${esc(p.headline)}</div><span class="tag w" style="align-self:flex-start">${p.honoree} Honoree</span></a>`;
  return `
<section class="phead" style="padding-bottom:0"><div class="wrap">
  <span class="kicker">HBCU Achiever Awards</span>
  <h1 class="h1">Celebrating Those Who Carry <span class="it gold-text">the Legacy Forward</span></h1>
  <p class="lede">Achievement is measured not only by the positions we hold, but also by the lives we influence, the opportunities we create and the communities we strengthen. Presented by <a class="vi-link" href="https://voteinfluencers.com" target="_blank" rel="noopener">Vote Influencers</a> in Washington, D.C.</p>
</div></section>
<section class="sec" style="padding-top:60px"><div class="wrap">
  <div class="mosaic">
    <figure class="m1"><img src="assets/img/presentation.jpg" alt="Award presentation, 2026"></figure>
    <figure class="m2"><img src="assets/img/stage-wide.jpg" alt="Honoree speaking, 2026" loading="lazy"></figure>
    <figure class="m3"><img src="assets/img/crystals.jpg" alt="Crystal awards" loading="lazy"></figure>
    <figure class="m4"><img src="assets/img/crowd-2.jpg" alt="Audience, 2026" loading="lazy"></figure>
    <figure class="m5"><img src="assets/img/chris-mic.jpg" alt="Christopher Smith hosting" loading="lazy"></figure>
  </div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap">
  <div class="sec-head"><div><span class="kicker">Class of 2026 · 3rd Annual</span><h2 class="h2">September 17, 2026</h2></div><button class="btn btn-gold" data-recap>${I.play} Watch the recap</button></div>
  <div class="hon-wall">${h26.map(hon).join("")}</div>
  <a class="bk-strip" href="#/booklet"><img src="assets/booklet/2026/t01.jpg" alt=""><span><b>Read the 2026 program booklet</b><em>The full program, every honoree’s story and past classes, page by page.</em></span>${I.arrow}</a>
  <div class="sec-head" style="margin-top:100px"><div><span class="kicker">Class of 2025 · 2nd Annual</span><h2 class="h2">Kitchen + Kocktails, Washington, D.C.</h2></div><p class="lede">Thursday, September 25, 2025.</p></div>
  <div class="hon-wall">${h25.map(hon).join("")}</div>
  ${h24.length ? `<div class="sec-head" style="margin-top:100px"><div><span class="kicker">Class of 2024 · 1st Annual</span><h2 class="h2">The inaugural class</h2></div><p class="lede">Where the HBCU Achiever Awards began.</p></div>
  <div class="hon-wall">${h24.map(hon).join("")}</div>` : ""}
</div></section>
<section class="sec light"><div class="wrap">
  <div class="sec-head"><div><span class="kicker">Award categories</span><h2 class="h2">${HA.awards.length} awards. <span class="it">One standard.</span></h2></div><a class="btn btn-dark" href="#/nominate">Nominate an achiever ${I.arrow}</a></div>
  <div class="awgrid">${HA.awards.map((a, i) => `<div class="aw rv"><i>${String(i + 1).padStart(2, "0")}</i><div><b>${a[0]}</b><p>${a[1]}</p></div></div>`).join("")}</div>
  <div class="claim" style="background:#fff;border-color:rgba(142,28,53,.25);color:var(--ink)"><div><b style="font:500 20px/1.2 var(--f-d)">Selection is independent.</b><div style="color:#5e544a;font-size:14px;margin-top:4px">Awards are never tied to paid membership or sponsorship, and they are separate from the annual Who\'s Who.</div></div><a class="btn btn-ghost" href="#/partners">Sponsor the awards</a></div>
</div></section>`;
}

/* ---------- BUSINESSES ---------- */
const allBiz = () => { const seen = new Set(); return HA.businesses.map(b => ({ ...b, category: b.cat, person: bySlug[b.owner] })).concat((X().D.biz || []).map(b => ({ ...b, person: X().byId(b.profile_id) }))).filter(b => { const k = b.name.toLowerCase(); return !seen.has(k) && seen.add(k); }); };
const bizTag = b => b.sponsored ? "Corporate Sponsor" : b.relation === "alumni_owned" && b.ownership_verified ? "HBCU Alumni-Owned" : "HBCU-Connected";
HA.bizCard = b => { const o = b.person, l = (u, t) => safeUrl(u) ? `<a class="btn btn-ghost btn-sm" href="${esc(u)}" target="_blank" rel="noopener">${t}</a>` : ""; return `<div class="bz rv in"><div style="display:flex;justify-content:space-between;align-items:flex-start">${b.logo_url ? `<img class="lg" src="${esc(b.logo_url)}" alt="" loading="lazy">` : `<span class="lg">${esc(b.name.split(" ").filter(w => /^[A-Z]/.test(w)).map(w => w[0]).join("").slice(0, 2))}</span>`}<span class="tag${bizTag(b) === "HBCU Alumni-Owned" ? " ok" : ""}">${bizTag(b)}</span></div><b style="font:500 22px/1.2 var(--f-d)">${esc(b.name)}</b><div style="color:var(--mute);font-size:14.5px">${esc(b.blurb)}</div>${b.services ? `<div style="font-size:14px">${esc(b.services)}</div>` : ""}<div style="display:flex;gap:8px;flex-wrap:wrap"><span class="tag">${esc(HA.catName(b.category))}</span>${b.city ? `<span class="tag">${esc([b.city, b.state].filter(Boolean).join(", "))}</span>` : ""}${b.service_area ? `<span class="tag">Serves ${esc(b.service_area)}</span>` : ""}</div>${o ? `<a href="#/p/${o.slug}" style="display:flex;gap:10px;align-items:center;margin-top:auto;padding-top:14px;border-top:1px solid var(--line)">${av(o, 34)}<span style="font-size:13.5px"><b>${esc(o.name)}</b><br><span style="color:var(--mute)">${esc(b.school || o.school)}</span></span></a>` : ""}<div style="display:flex;gap:8px;flex-wrap:wrap">${l(b.url, "Visit website")}${l(b.shop_url, "Shop online")}${l(b.booking_url, "Book an appointment")}</div></div>`; };
function vBusinesses() {
  const all = allBiz(), u = f => [...new Set(all.map(f).filter(Boolean))].sort(), sel = (id, t, l) => `<select class="field" id="${id}" aria-label="${t}"><option value="">${t}</option>${l.map(x => `<option>${esc(x)}</option>`).join("")}</select>`;
  return `
<section class="phead"><div class="wrap"><span class="kicker">HBCU Businesses</span><h1 class="h1">Support the Businesses <span class="it gold-text">Within Our Community</span></h1><p class="lede">Across the nation, HBCU alumni are building businesses, providing professional services, creating jobs and contributing to the economic vitality of their communities. Economic empowerment begins with awareness, relationships and intentional support.</p></div></section>
<section style="padding-bottom:120px"><div class="wrap">
  <div class="dir-top"><form class="search" onsubmit="return false" style="max-width:none;flex:1">${I.search}<input id="bQ" placeholder="Product, service, owner or city" aria-label="Search businesses"></form><a class="btn btn-gold" href="#/me/business">List your business</a></div>
  <div class="gfil">${sel("bC", "All industries", u(b => HA.catName(b.category)))}${sel("bS", "All HBCUs", u(b => b.school || (b.person || {}).school))}${sel("bR", "All listings", ["HBCU Alumni-Owned", "HBCU-Connected", "Corporate Sponsor"])}</div>
  <div class="biz" id="bizList">${all.map(HA.bizCard).join("")}</div>
  <p class="note" style="margin-top:24px">A business is labeled HBCU Alumni-Owned only after we have verified its ownership.</p>
  ${X().premiumRail("business", p => p.business) ? `<div style="margin-top:60px">${X().premiumRail("business", p => p.business, "Premium members with businesses")}</div>` : ""}
</div></section>`;
}

/* ---------- EVENTS ---------- */
const evWhen = e => e.starts_at ? new Date(e.starts_at).toLocaleString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) : "Date to be announced";
function vEvents() {
  const ev = X().D.events || [], now = Date.now(), up = ev.filter(e => !e.starts_at || new Date(e.starts_at) >= now), past = ev.filter(e => e.starts_at && new Date(e.starts_at) < now);
  const card = e => `<a class="ev rv" href="#/event/${e.id}"><span class="city">${esc(e.city)}</span><b style="font:400 28px/1.05 var(--f-d)">${esc(e.title)}</b><div style="color:var(--mute)">${esc(e.kind)}</div><div class="mono" style="margin-top:auto">${esc(evWhen(e))}</div></a>`;
  return `
<section class="phead"><div class="wrap"><span class="kicker">HBCU Achievers Connect: Bringing Our Community Together</span><h1 class="h1">Different Campuses. <span class="it gold-text">Shared Purpose.</span></h1><p class="lede">The spirit of the HBCU experience is rooted in community. We are bringing that spirit into cities across the nation, so alumni and professionals can gather, build relationships, celebrate accomplishments and support one another.</p></div></section>
<section style="padding-bottom:120px"><div class="wrap">${up.length ? `<div class="events">${up.map(card).join("")}</div>` : ""}
<div class="sec-head" style="margin-top:${up.length ? 80 : 0}px"><div><span class="kicker">Inaugural 2027</span><h2 class="h2">National Networking Tour</h2></div><a class="btn btn-gold" href="#/tour">Explore the tour ${I.arrow}</a></div><div class="stops">${X().D.tour.map(X().stopCard).join("")}</div>
<div class="hero-ctas"><button class="btn btn-ghost" data-ask-form="tour_notify">Receive event announcements</button><button class="btn btn-ghost" data-ask-form="tour_request">Request a stop in my city</button></div>
<div class="sec-head" style="margin-top:100px"><div><span class="kicker">Past · September 17, 2026</span><h2 class="h2">3rd Annual HBCU Achiever Awards</h2></div><button class="btn btn-gold" data-recap>${I.play} Watch the recap</button></div>
<div class="mosaic"><figure class="m1"><img src="assets/img/room.jpg" alt="The room, 2026" loading="lazy"></figure><figure class="m2"><img src="assets/img/group-delta.jpg" alt="Guests, 2026" loading="lazy"></figure><figure class="m3"><img src="assets/img/lounge.jpg" alt="Lounge, 2026" loading="lazy"></figure><figure class="m4"><img src="assets/img/group-brothers.jpg" alt="Guests, 2026" loading="lazy"></figure><figure class="m5"><img src="assets/img/crowd.jpg" alt="Crowd, 2026" loading="lazy"></figure></div>
${past.length ? `<div class="events" style="margin-top:40px">${past.map(card).join("")}</div>` : ""}</div></section>`;
}
function vEvent(id) {
  const e = (X().D.events || []).find(x => String(x.id) === id); if (!e) return vEvents(); const city = (e.city || "").split(",")[0], near = city ? P.filter(p => p.city === city).slice(0, 8) : [];
  return `<section class="phead"><div class="wrap"><a class="linkish" href="#/events">All events</a><span class="kicker" style="display:flex;margin-top:22px">${esc(e.kind)}</span><h1 class="h1">${esc(e.title)}</h1><p class="lede">${esc([e.city, evWhen(e)].filter(Boolean).join(" · "))}</p><div class="hero-ctas"><button class="btn btn-gold" data-ask-form="event" data-ref="${esc(e.id)}" data-title="${esc(e.title)}">I'm interested in attending</button></div></div></section>
<section style="padding-bottom:120px"><div class="wrap"><div class="prose">${esc(e.details).split(/\n\s*\n/).map(t => `<p>${t}</p>`).join("")}</div>${near.length ? `<div class="sec-head" style="margin-top:50px"><h2 class="h2">HBCU Achievers in ${esc(city)}</h2></div><div class="grid-cards">${near.map(yCard).join("")}</div>` : ""}</div></section>`;
}

/* ---------- SCHOOLS ---------- */
const schoolCard = (s, n) => { const mk = s.name.replace(/University|College|of|the|at|and|State|&/g, " ").trim().split(/\s+/).map(w => w[0]).join("").slice(0, 3); return `<a class="school" href="${schoolUrl(s)}"><span class="mk">${esc(mk)}</span><span><b>${esc(s.name)}</b><span>${esc(s.city)}, ${esc(s.st)}${s.historical ? " · Historical" : ""}</span></span>${n ? `<em>${n}</em>` : ""}</a>`; };
function vSchools() {
  const states = [...new Set(HA.schools.map(s => s.st))].sort();
  return `
<section class="phead"><div class="wrap"><span class="kicker">HBCU Schools</span><h1 class="h1">The Institutions <span class="it gold-text">That Shaped Us</span></h1><p class="lede">From institutions founded in the aftermath of emancipation to universities that have become centers of research, innovation and professional leadership, these campuses represent an extraordinary chapter in American higher education. Attended but didn't graduate? You belong here too.</p></div></section>
<section class="sec light" style="padding-top:80px"><div class="wrap">
  <div class="dir-top"><form class="search" onsubmit="return false" style="max-width:none;flex:1;background:#fff;border-color:rgba(10,8,9,.15)">${I.search}<input id="sQ" placeholder="Name, former name or abbreviation" aria-label="Search HBCUs" style="color:var(--ink)"></form>
  <select class="field" id="sSt" aria-label="State" style="width:auto;background-color:#fff;color:var(--ink);border-color:rgba(10,8,9,.15)"><option value="">All states</option>${states.map(s => `<option>${esc(s)}</option>`).join("")}</select></div>
  <div class="schools" id="schoolList"></div>
  <p class="note" style="margin-top:28px">Institutions are listed for reference. A listing does not mean a school endorses or is affiliated with HBCU Achievers.</p>
</div></section>`;
}
function renderSchools() {
  const q = ($("#sQ").value || "").toLowerCase().trim(), st = $("#sSt").value;
  const l = HA.schools.filter(s => (!q || [s.name, s.city, ...(s.aliases || []), ...(s.former_names || [])].join(" | ").toLowerCase().includes(q)) && (!st || s.st === st)), grp = (t, a) => a.length ? `${t ? `<h3 class="h3 sch-h">${t}</h3>` : ""}${a.map(s => schoolCard(s, membersOf(s).length)).join("")}` : "";
  $("#schoolList").innerHTML = grp("", l.filter(s => !s.historical)) + grp("Historical institutions", l.filter(s => s.historical)) || `<p>No school matches that search.</p>`;
}

/* ---------- SCHOOL + CLASS PAGES (classmates find each other) ---------- */
const slugify = s => String(s || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const schoolOf = name => {
  if (!name) return null; const n = name.toLowerCase().trim(), al = HA.schools.filter(s => [...(s.aliases || []), ...(s.former_names || [])].some(a => a.toLowerCase() === n));
  return HA.schools.find(s => s.name.toLowerCase() === n) || (al.length === 1 ? al[0] : null) || HA.schools.find(s => s.name.toLowerCase().startsWith(n + " ") || n.startsWith(s.name.toLowerCase()));
};
const schoolBySlug = slug => HA.schools.find(s => slugify(s.name) === slug) || HA.schools.find(s => (s.aliases || []).some(a => a.length > 6 && slugify(a) === slug));
const membersOf = s => P.filter(p => attended(p, s));
const yearOf = p => /^\d{4}$/.test(p.cls || "") ? +p.cls : 0;
const schoolUrl = s => `#/school/${slugify(s.name)}`;
const classUrl = (s, y) => `#/class/${slugify(s.name)}/${y}`;
const yy = y => "’" + String(y).slice(2);
const NOW_YEAR = new Date().getFullYear();
const shortName = s => s.name.replace(/ University$| College$/, "").replace(/^University of the /, "");
/* profile header: school links to its page, class year to the class page */
const schoolLink = p => {
  const s = schoolOf(p.school); if (!s) return schoolLine(p);
  const y = yearOf(p);
  return `<a href="${schoolUrl(s)}">${esc(p.school)}</a>${y ? ` · <a href="${classUrl(s, y)}" title="Class of ${y}">${p.affiliation === "Student" ? "Class of " + y : yy(y)}</a>` : ""}`;
};
const nextReunion = y => { const gap = NOW_YEAR - y; if (gap < 1) return null; const n = Math.ceil(gap / 5) * 5; return [n, y + n]; };
const classFinder = (s, y = "") => `
  <form class="cls-find" data-find="${slugify(s.name)}">
    <label><span>Find your class</span><input class="field" name="y" inputmode="numeric" maxlength="4" pattern="\\d{4}" placeholder="Year you graduated" value="${y}" required></label>
    <button class="btn btn-gold">Go ${I.arrow}</button>
  </form>`;

function schoolFacts(s) {
  const web = safeUrl(s.website), rows = [["Location", `${s.city}, ${s.st}`], ["Founded", s.founded], ["Type", [s.control, s.level].filter(Boolean).join(", ")], ["Status", s.historical ? "Historical affiliation" : s.operating === "Under review" ? "Being confirmed" : s.operating], ["Federal HBCU designation", s.federal_hbcu ? "Yes" : ""], ["Accreditation", s.accreditation === "Accredited" ? `Accredited${s.accreditor ? " · " + s.accreditor : ""}` : ""], ["Also known as", (s.aliases || []).join(", ")], ["Former names", (s.former_names || []).join(", ")]].filter(r => r[1]);
  const wh = X().D.entries.filter(e => e.institution === s.slug), biz = allBiz().filter(b => schoolOf(b.school || (b.person || {}).school) === s), rail = X().premiumRail("school", p => attended(p, s)), open = X().isOpen() && s.eligible;
  return `<div class="panel sfacts"><dl>${rows.map(r => `<div><dt>${r[0]}</dt><dd>${esc(r[1])}</dd></div>`).join("")}</dl>${s.history ? para(s.history) : ""}<div class="hero-ctas" style="margin-top:20px">${web ? `<a class="btn btn-ghost btn-sm" href="${esc(web)}" target="_blank" rel="noopener">Official website</a>` : ""}${open ? `<a class="btn btn-gold btn-sm" href="#/founding/register">Register for the Founding 1,000</a><a class="btn btn-ghost btn-sm" href="#/nominate?for=whos-who&school=${encodeURIComponent(s.name)}">Nominate someone from ${esc(shortName(s))}</a>` : ""}</div><p class="note">HBCU Achievers is independent. This page does not mean the institution endorses or is affiliated with us.</p></div>
  ${wh.length ? `<div class="sec-head" style="margin-top:60px"><h2 class="h2">Founding 1,000 honorees</h2></div><div class="yfaces">${[...wh].sort((a, b) => a.snapshot.name.localeCompare(b.snapshot.name)).map(X().face).join("")}</div>` : ""}${rail}
  ${biz.length ? `<div class="sec-head" style="margin-top:60px"><h2 class="h2">Businesses from the ${esc(shortName(s))} community</h2></div><div class="biz">${biz.map(HA.bizCard).join("")}</div>` : ""}`;
}
function vSchool(slug) {
  const s = schoolBySlug(slug);
  if (!s) return `<section class="phead"><div class="wrap"><h1 class="h1">School not found.</h1><p class="lede"><a href="#/schools" style="color:var(--gold-2)">See every HBCU</a></p></div></section>`;
  const ms = membersOf(s), years = {};
  ms.forEach(p => { const y = yearOf(p); if (y) (years[y] = years[y] || []).push(p); });
  const ys = Object.keys(years).map(Number).sort((a, b) => b - a);
  const decades = [...new Set(ys.map(y => Math.floor(y / 10) * 10))];
  const hon = ms.filter(p => p.honoree), mentors = ms.filter(p => p.mentor);
  const sorted = [...ms].sort((a, b) => (yearOf(b) || 0) - (yearOf(a) || 0) || a.name.localeCompare(b.name));
  return `
<section class="phead cls-head"><div class="wrap">
  <span class="kicker">${s.historical ? "Historical institution" : "HBCU"} · ${esc(s.city)}, ${esc(s.st)}</span>
  <h1 class="h1">${esc(s.name)}</h1>
  <p class="lede">${ms.length ? `${ms.length} ${ms.length === 1 ? "achiever" : "achievers"} from the yard so far.` : "No one from this campus is in the directory yet."} Pick your year to see who you walked with.</p>
  ${classFinder(s)}
</div></section>
<section class="sec" style="padding-top:20px"><div class="wrap">
  ${schoolFacts(s)}
  <div class="stats cls-stats"><div><b>${ms.length}</b><span>Achievers</span></div><div><b>${ys.length}</b><span>Classes represented</span></div><div><b>${hon.length}</b><span>Award honorees</span></div><div><b>${mentors.length}</b><span>Open to mentor</span></div></div>
  ${ys.length ? `<div class="sec-head" style="margin-top:70px"><div><span class="kicker">The classes</span><h2 class="h2">Find your year.</h2></div><p class="lede">Every class with someone here. Tap a year to see your classmates.</p></div>
  <div class="cls-decades">${decades.map(d => `<div class="cls-dec"><b>${d}s</b><div>${ys.filter(y => Math.floor(y / 10) * 10 === d).sort().map(y => `<a class="cls-chip" href="${classUrl(s, y)}">${yy(y)}<em>${years[y].length}</em></a>`).join("")}</div></div>`).join("")}</div>` : ""}
  ${hon.length ? `<div class="sec-head" style="margin-top:80px"><div><span class="kicker">HBCU Achiever Awards</span><h2 class="h2">Honored from ${esc(shortName(s))}.</h2></div></div><div class="grid-cards">${hon.map(yCard).join("")}</div>` : ""}
  <div class="sec-head" style="margin-top:80px"><div><span class="kicker">Everyone from the yard</span><h2 class="h2">${ms.length ? "All achievers" : "Be the first."}</h2></div>${ms.length ? `<a class="btn btn-ghost" href="#/find?school=${encodeURIComponent(s.name)}">Filter in the directory ${I.arrow}</a>` : ""}</div>
  ${ms.length ? `<div class="grid-cards">${sorted.map(yCard).join("")}</div>` : `<div class="cls-empty"><div class="h3">Put ${esc(shortName(s))} on the map.</div><p>Claim your spot and your class page goes live for everyone you graduated with.</p><a class="btn btn-gold" href="#/join?school=${encodeURIComponent(s.name)}">Join from ${esc(shortName(s))} ${I.arrow}</a></div>`}
</div></section>`;
}

function vClass(slug, year) {
  const s = schoolBySlug(slug), y = +year;
  if (!s || !(y >= 1865 && y <= NOW_YEAR + 6)) return vSchool(slug);
  const ms = membersOf(s), mates = ms.filter(p => yearOf(p) === y).sort((a, b) => a.name.localeCompare(b.name));
  const era = ms.filter(p => yearOf(p) && yearOf(p) !== y && Math.abs(yearOf(p) - y) <= 4).sort((a, b) => Math.abs(yearOf(a) - y) - Math.abs(yearOf(b) - y)).slice(0, 8);
  const count = yr => ms.filter(p => yearOf(p) === yr).length;
  const nav = [-3, -2, -1, 1, 2, 3].map(d => y + d).filter(v => v <= NOW_YEAR + 6);
  const re = nextReunion(y), student = y > NOW_YEAR;
  const mentors = mates.filter(p => p.mentor).length;
  return `
<section class="phead cls-head cls-year" data-yy="${yy(y)}"><div class="wrap">
  <a class="cls-crumb" href="${schoolUrl(s)}">${I.cap} ${esc(s.name)}</a>
  <h1 class="h1">Class of <span class="it gold-text">${y}</span></h1>
  <p class="lede">${mates.length ? `${mates.length} ${mates.length === 1 ? "classmate is" : "classmates are"} here from ${esc(shortName(s))}, ${yy(y)}. Same yard, same years, same stories.` : `No one from ${esc(shortName(s))} ${yy(y)} has claimed a spot yet. Be the first, then bring your line, your band, your floor.`}</p>
  <div class="cls-acts">
    <button class="btn btn-gold" data-invite>${I.share} Invite your classmates</button>
    <a class="btn btn-ghost" href="#/join?school=${encodeURIComponent(s.name)}&cls=${y}">${I.plus} I’m in the Class of ${y}</a>
  </div>
</div></section>
<section class="sec" style="padding-top:20px"><div class="wrap">
  <div class="stats cls-stats"><div><b>${mates.length}</b><span>Classmates here</span></div><div><b>${era.length}</b><span>Within four years</span></div><div><b>${mentors}</b><span>Open to mentor</span></div><div><b>${student ? y : re ? re[1] : NOW_YEAR}</b><span>${student ? "Graduation year" : re ? `Your ${re[0]}th reunion` : "Reunion year"}</span></div></div>
  <nav class="cls-nav">${nav.map(v => `<a href="${classUrl(s, v)}" class="${count(v) ? "has" : ""}">${v < y ? "← " : ""}${yy(v)}${count(v) ? ` <em>${count(v)}</em>` : ""}${v > y ? " →" : ""}</a>`).join("")}</nav>
  ${mates.length ? `<div class="grid-cards" style="margin-top:40px">${mates.map(yCard).join("")}</div>` : `
  <div class="cls-empty"><div class="cls-big">${yy(y)}</div><div class="h3">Your class page is waiting.</div><p>Claim your spot and it goes live with your name on it. Then send this page to the group chat so your classmates can find you.</p>
    <div class="cls-acts"><a class="btn btn-gold" href="#/join?school=${encodeURIComponent(s.name)}&cls=${y}">Claim your spot ${I.arrow}</a><button class="btn btn-ghost" data-invite>${I.share} Send to the group chat</button></div></div>`}
  ${era.length ? `<div class="sec-head" style="margin-top:80px"><div><span class="kicker">Same yard, same era</span><h2 class="h2">You probably crossed paths.</h2></div><p class="lede">${esc(shortName(s))} achievers within four years of ${y}.</p></div><div class="grid-cards">${era.map(yCard).join("")}</div>` : ""}
  <div class="cls-foot">${classFinder(s)}<a class="btn btn-ghost" href="${schoolUrl(s)}">All of ${esc(shortName(s))} ${I.arrow}</a></div>
</div></section>`;
}

function bindSchoolPages(slug, year) {
  const s = schoolBySlug(slug); if (!s) return;
  document.title = (year ? `Class of ${year} · ` : "") + s.name + " · HBCU Achievers";
  $$("[data-find]").forEach(f => f.addEventListener("submit", e => { e.preventDefault(); const y = +new FormData(f).get("y"); if (y >= 1865 && y <= NOW_YEAR + 6) location.hash = classUrl(s, y); }));
  $$("[data-invite]").forEach(b => b.addEventListener("click", async () => {
    /* classes with members have their own preview card; an empty class borrows the school's card */
    const has = membersOf(s).some(p => yearOf(p) === +year);
    const url = has ? `https://hbcuachievers.com/class/${slugify(s.name)}/${year}/` : `https://hbcuachievers.com/school/${slugify(s.name)}/?class=${year}`;
    const text = `${s.name}, Class of ${year}: we’re building our class page on HBCU Achievers. Claim your spot so we can find each other.`;
    if (navigator.share && matchMedia("(pointer:coarse)").matches) { try { await navigator.share({ title: `${shortName(s)} ${yy(year)} on HBCU Achievers`, text, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
    (navigator.clipboard ? navigator.clipboard.writeText(text + " " + url) : Promise.reject()).then(() => toast("Invite copied. Paste it in the group chat."), () => prompt("Copy this invite", text + " " + url));
  }));
}

/* ---------- JOIN ---------- */
function vJoin(params) {
  const claim = bySlug[params.get("claim")];
  return `
<section class="phead"><div class="wrap"><span class="kicker">${claim ? "Claim your honoree page" : "Join the network"}</span><h1 class="h1">${claim ? `Welcome, <span class="it gold-text">${esc(claim.name)}.</span>` : `Your HBCU Journey. Your Professional Story. <span class="it gold-text">Your Legacy.</span>`}</h1><p class="lede">Joining is free. Three short steps, and your answers save on this device as you go. Our editors review every profile before it is published.</p></div></section>
<section style="padding-bottom:120px"><div class="wrap formwrap">
  <form id="joinForm" class="panel" style="padding:36px">
    <div class="steps"><span class="on"></span><span></span><span></span></div>
    <div data-step="0">
      <h3 class="h3" style="margin-bottom:22px">Your HBCU connection</h3>
      <div class="fgrid2">
        <label class="fl full">Full name<input class="field" name="name" required value="${claim ? esc(claim.name) : ""}" placeholder="Dr. Angela Williams"></label>
        <label class="fl">HBCU<select class="field" name="school" required>${X().schoolOptions(params.get("school") || "")}</select><input class="field" name="school_other" placeholder="Type your school's name" hidden></label>
        <label class="fl">Affiliation<select class="field" name="aff"><option>Alumnus / Alumna</option><option>Attended</option><option>Current student</option><option>Faculty / Staff</option></select></label>
        <label class="fl">Class year (if applicable)<input class="field" name="cls" inputmode="numeric" maxlength="4" placeholder="2005" value="${esc((params.get("cls") || "").replace(/\D/g, "").slice(0, 4))}"></label>
        <label class="fl">Organization (optional)<input class="field" name="greek" placeholder="Fraternity, sorority, band, team…"></label>
      </div>
    </div>
    <div data-step="1" hidden>
      <h3 class="h3" style="margin-bottom:22px">Your work</h3>
      <div class="fgrid2">
        <label class="fl full">Headline<input class="field" name="headline" value="${claim ? esc(claim.headline) : ""}" placeholder="Healthcare Executive & Community Advocate"></label>
        <fieldset class="fl full catpick"><legend>Professional categories <small class="note">Choose every one that fits</small></legend>${HA.categories.map(c => `<label><input type="checkbox" name="cats" value="${esc(c)}"><span>${esc(c)}</span></label>`).join("")}</fieldset><label class="fl">Employer or organization<input class="field" name="employer"></label>
        <label class="fl">Career level<select class="field" name="level">${HA.levels.map(c => `<option>${c}</option>`).join("")}</select></label>
        <label class="fl">City<input class="field" name="city" placeholder="Atlanta"></label>
        <label class="fl">State<input class="field" name="st" maxlength="2" placeholder="GA"></label>
        <label class="fl">Business name (optional)<input class="field" name="business"></label>
        <label class="fl">LinkedIn or website<input class="field" name="url" placeholder="https://"></label>
        <label class="fl full">Short bio<textarea class="field" name="bio" placeholder="What you do, who you serve and what you’re proud of."></textarea></label>
      </div>
    </div>
    <div data-step="2" hidden>
      <h3 class="h3" style="margin-bottom:22px">Contact &amp; permissions</h3>
      <div class="fgrid2">
        <label class="fl">Email<input class="field" type="email" name="email" required></label>
        <label class="fl">Phone (optional)<input class="field" type="tel" name="phone"></label>
        <label class="toggle fl full" style="font-weight:600">I’m open to mentoring students and early-career professionals<input type="checkbox" name="mentor"><i></i></label>
        <label class="toggle fl full" style="font-weight:600">Show my email to verified members<input type="checkbox" name="showEmail"><i></i></label>
      </div>
      <label class="ck" style="margin-top:18px"><input type="checkbox" name="consent" required><span>My information is accurate, and HBCU Achievers may publish my profile after it is reviewed. I can edit it or take it down later.</span></label>
      <p class="note" style="margin-top:14px">Standard membership is free. Premium (${X().price()} a year) is optional, and neither one is an award or a Who's Who selection.</p>
    </div>
    <div style="display:flex;justify-content:space-between;margin-top:28px;gap:10px">
      <button type="button" class="btn btn-ghost" id="jBack" style="visibility:hidden">Back</button>
      <button type="button" class="btn btn-gold" id="jNext">Continue ${I.arrow}</button>
    </div>
  </form>
  <div class="preview-sticky">
    <div class="mono" style="color:var(--gold);margin-bottom:14px">Live preview</div>
    <div class="ycard" id="jPrev" style="--h1:345;--h2:42"></div>
    <p class="note">You can add your photo as soon as your account is created.</p>${X().isOpen() ? `<p class="note">Want to be considered for the 2027 Who's Who? <a class="linkbtn" href="#/founding/register">Register for the Founding 1,000</a>. It is a separate, free form.</p>` : ""}
  </div>
</div></section>`;
}
function bindJoin() {
  const form = $("#joinForm"); let step = 0;
  const data = () => { const fd = new FormData(form), d = Object.fromEntries(fd); d.cats = fd.getAll("cats"); d.cat = d.cats[0] || ""; if (d.school === "__other") d.school = d.school_other; return d; };
  const saved = X().store.get("ha-join-draft"); if (saved && !location.hash.includes("claim=")) Object.entries(saved).forEach(([k, v]) => { if (k === "cats") $$("[name=cats]", form).forEach(c => c.checked = v.includes(c.value)); else if (form[k] && form[k].type === "checkbox") form[k].checked = !!v; else if (form[k] && k !== "school" && !form[k].value) form[k].value = v; }); if (saved && saved.school && !form.school.value) { form.school.value = saved.school; if (form.school.value !== saved.school) { form.school.value = "__other"; form.school_other.value = saved.school; } }
  const preview = () => {
    const d = data(), name = d.name || "Your Name";
    const p = { name, initials: name.replace(/^(Dr|Rev|Col)\.?\s+/, "").split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase(), headline: d.headline || "Your headline", school: d.school, cls: d.cls, city: d.city, st: (d.st || "").toUpperCase(), tone: [345, 42], affiliation: d.aff };
    $("#jPrev").innerHTML = yCard({ ...p, slug: "preview" }).replace(/^\s*<div class="ycard"[^>]*>/, "").replace(/<\/div>\s*$/, "");
    $("#jPrev .ft").innerHTML = `<span class="tag">${esc(d.cat || "Your field")}</span>${d.mentor ? `<span class="tag ok">Open to mentor</span>` : ""}`;
  };
  const keep = () => { form.school_other.hidden = form.school.value !== "__other"; const d = data(); delete d.password; delete d.consent; delete d.school_other; X().store.set("ha-join-draft", d); };
  form.addEventListener("input", () => { keep(); preview(); }); form.school_other.hidden = form.school.value !== "__other"; preview();
  const show = () => { $$("[data-step]").forEach(s => s.hidden = +s.dataset.step !== step); $$(".steps span").forEach((s, i) => s.classList.toggle("on", i <= step)); $("#jBack").style.visibility = step ? "visible" : "hidden"; $("#jNext").innerHTML = step === 2 ? `Submit for review ${I.arrow}` : `Continue ${I.arrow}`; };
  $("#jBack").addEventListener("click", () => { step--; show(); });
  $("#jNext").addEventListener("click", () => {
    const cur = $(`[data-step="${step}"]`); const bad = $$("[required]", cur).find(i => i.type === "checkbox" ? !i.checked : !i.value) || (step === 0 && form.school.value === "__other" && !form.school_other.value && form.school_other);
    if (bad) { bad.focus(); bad.style.borderColor = "var(--wine-2)"; toast("Please fill in the required fields."); return; }
    if (step < 2) { step++; show(); return; }
    const d = data();
    if (HA.act && HA.act.joinSubmit) { HA.act.joinSubmit(d, form); return; }
    toast("We could not reach the server. Your answers are saved on this device.");
  });
}

/* ---------- NOMINATE ---------- */
function vNominate(params) {
  const who = params.get("for") === "whos-who", open = X().isOpen();
  return `
<section class="phead"><div class="wrap"><span class="kicker">Nominate an HBCU Achiever</span><h1 class="h1">Someone you know <span class="it gold-text">belongs on the record.</span></h1><p class="lede">The people most deserving of recognition are often the last to ask for it. Nominations are free, reviewed by our selection team and never tied to membership or sponsorship.</p></div></section>
<section style="padding-bottom:120px"><div class="wrap formwrap">
  <form id="nomForm" class="panel fform">
    <div class="fgrid2">
      <label class="fl full">Nominate for<select class="field" name="program">${open ? `<option value="whos_who"${who ? " selected" : ""}>Who's Who of HBCU Achievers: The Founding 1,000</option>` : ""}<option value="award"${who && open ? "" : " selected"}>HBCU Achiever Award</option>${open ? `<option value="both">Both</option>` : ""}</select></label>
      <label class="fl">Nominee's full name<input class="field" name="nominee" required></label>
      <label class="fl" data-award>Award category<select class="field" name="award">${HA.awards.map(a => `<option>${esc(a[0])}</option>`).join("")}</select></label>
      <label class="fl">HBCU<select class="field" name="school">${X().schoolOptions(params.get("school") || "")}</select></label>
      <label class="fl">Current role<input class="field" name="role" placeholder="Title, organization"></label>
      <label class="fl">City and state<input class="field" name="city"></label>
      <label class="fl">Nominee's email, if you have it<input class="field" type="email" name="nemail"></label>
      <label class="fl full">Why this person?<small class="note">What have they accomplished, and who is better off because of it?</small><textarea class="field" name="why" required maxlength="4000" style="min-height:160px"></textarea></label>
      <label class="fl full">Links that support the nomination (optional)<input class="field" name="links"></label>
      <label class="fl">Your name<input class="field" name="by" required></label>
      <label class="fl">Your email<input class="field" type="email" name="email" required></label>
      <label class="fl full">How do you know them?<input class="field" name="relationship" placeholder="Colleague, classmate, mentor, I am nominating myself…"></label>
    </div>
    <button class="btn btn-gold" style="margin-top:24px">Submit nomination ${I.arrow}</button>
  </form>
  <aside><div class="panel"><h3>What happens next</h3><div class="timeline">${[["We verify", "Staff confirm the HBCU connection and the accomplishments."], ["The committee reviews", "People, not software, make every decision."], ["We contact the nominee", "Nothing is published until they accept and approve it."]].map(s => `<div class="tl"><b style="font-size:18px">${s[0]}</b><p>${s[1]}</p></div>`).join("")}</div></div>${open ? `<p class="note">Who's Who nominations close ${X().closeDay()}. A nomination does not guarantee selection.</p>` : ""}</aside>
</div></section>`;
}
function bindNominate() {
  const f = $("#nomForm"), sync = () => $("[data-award]", f).hidden = f.program.value === "whos_who"; f.program.addEventListener("change", sync); sync();
  f.addEventListener("submit", e => {
    e.preventDefault(); const d = Object.fromEntries(new FormData(f)); if (d.program === "whos_who") d.award = ""; if (d.school === "__other") d.school = "";
    if (!(HA.act && HA.act.nominate)) return toast("We could not reach the server. Please try again.");
    const b = $("button", f); b.disabled = true;
    HA.act.nominate(d).then(ok => { b.disabled = false; if (ok) f.innerHTML = `<div class="ok-box"><h3 class="h3">Thank you for nominating ${esc(d.nominee)}.</h3><p style="margin-top:10px;color:var(--cream-2)">Your nomination is with the selection team.</p><a class="btn btn-ghost" href="#/find" style="margin-top:18px">Explore the directory</a></div>`; });
  });
}

/* ---------- PARTNERS ---------- */
function vPartners() {
  const tiers = [["Presenting Partner", "Recognition on stage at the HBCU Achiever Awards, on the homepage and across the national tour."], ["Award Category Partner", "Your name alongside one award category for the year. Selection stays with the committee."], ["Tour City Partner", "Help host a networking evening in one of our tour cities."], ["Community Sponsor", "HBCU alumni-owned and local businesses supporting the yearbook and events."]];
  return `
<section class="phead"><div class="wrap"><span class="kicker">Sponsors &amp; Community Partners</span><h1 class="h1">Investing in Excellence. <span class="it gold-text">Advancing Opportunity.</span></h1><p class="lede">Our partners help us recognize people, preserve their stories and bring the community together in cities across the country.</p></div></section>
<section style="padding-bottom:120px"><div class="wrap">
  <div class="awards-band" style="border-radius:var(--r-lg);overflow:hidden;min-height:480px;margin-bottom:60px"><div class="ph"><img class="phimg" src="assets/img/group-brothers.jpg" alt="Guests at the 2026 HBCU Achiever Awards" loading="lazy"></div><div class="tx"><span class="kicker">Presented by</span><h2 class="h2" style="color:#fff;margin-top:16px"><a href="https://voteinfluencers.com" target="_blank" rel="noopener" style="color:inherit">Vote Influencers</a></h2><p class="lede" style="color:#ecc9d1;margin-top:16px">The civic engagement company behind the HBCU Achiever Awards, connecting culture, community and the ballot box.</p><a class="btn btn-gold" href="https://voteinfluencers.com/" target="_blank" rel="noopener" style="margin-top:26px;align-self:flex-start">voteinfluencers.com ↗</a></div></div>
  ${X().D.sponsors.length ? sponsorWall() : ""}
  <div class="biz" style="margin-top:40px">${tiers.map(t => `<div class="bz rv"><b style="font:500 26px/1.15 var(--f-d)">${t[0]}</b><p style="color:var(--mute)">${t[1]}</p></div>`).join("")}</div>
  <div class="claim"><div><b style="font:500 22px/1.2 var(--f-d)">Let's talk about working together.</b><div style="color:#ecc9d1;font-size:14px;margin-top:4px">Sponsorship never influences who is selected for an award or for the Who's Who.</div></div><button class="btn btn-gold" data-ask-form="sponsor">Start a conversation</button></div>
</div></section>`;
}

/* ---------- ABOUT ---------- */
function vAbout() {
  const c = bySlug["christopher-smith"], m = bySlug["makeda-mclune"];
  return `
<section class="phead"><div class="wrap"><span class="kicker">About HBCU Achievers</span><h1 class="h1">Rooted in Legacy. Connected by Excellence. <span class="it gold-text">United in Purpose.</span></h1></div></section>
<section class="sec" style="padding-top:10px"><div class="wrap essay"><div><span class="kicker">Our mission</span><h2 class="h2">Discover, celebrate, connect <span class="it">and advance.</span></h2></div><div class="prose">
  <p>HBCU Achievers is dedicated to discovering, celebrating, connecting and advancing individuals whose journeys have been shaped by Historically Black Colleges and Universities.</p>
  <p>Through professional recognition, meaningful networking, business discovery, mentorship and community engagement, we seek to strengthen the collective influence of the HBCU community while preserving the stories and accomplishments of its extraordinary members.</p>
  <p>Our mission is rooted in the belief that when we recognize one another's achievements, invest in one another's success and create opportunities for future generations, we carry forward the enduring legacy of the institutions that helped shape us.</p></div></div></section>
<section class="sec light"><div class="wrap essay"><div><span class="kicker">Our vision</span><h2 class="h2">A living historical record <span class="it">of HBCU excellence.</span></h2></div><div class="prose">
  <p>Our vision is to establish HBCU Achievers as a premier national community and living historical record of HBCU excellence.</p>
  <p>We envision a connected community where professionals across generations and industries can discover one another, establish meaningful relationships, support businesses, share opportunities and celebrate the accomplishments that define our collective legacy.</p>
  <p>Through recognition, connection and intentional support, HBCU Achievers seeks to expand the professional, economic and community influence of individuals connected to Historically Black Colleges and Universities.</p></div></div></section>
<section class="sec"><div class="wrap">
  ${c ? `<div class="awards-band" style="border-radius:var(--r-lg);overflow:hidden;min-height:560px"><div class="ph"><img class="phimg" src="${c.photo}" alt="${esc(c.name)}" loading="lazy"></div>
    <div class="tx"><span class="kicker">Founder</span><h2 class="h2" style="color:#fff;margin-top:16px">${esc(c.name)}</h2><p style="color:var(--gold-2);margin-top:8px;font-weight:600">${esc([c.school, c.greek].filter(Boolean).join(" · "))}</p><p class="lede" style="color:#ecc9d1;margin-top:18px">${esc((c.about || "").split(/\n\s*\n/)[0])}</p><a class="btn btn-gold" href="#/p/${c.slug}" style="margin-top:26px;align-self:flex-start">View Chris's profile ${I.arrow}</a></div></div>` : ""}
  ${m ? `<div class="grid-cards" style="margin-top:30px">${yCard(m)}</div>` : ""}
</div></section>
<section class="sec light" id="standards"><div class="wrap"><div class="sec-head"><div><span class="kicker">Our standards</span><h2 class="h2">Accuracy first. <span class="it">Always.</span></h2></div></div>
  <div class="rules">${[["Verified connections", "We confirm each HBCU connection. If you attended but did not graduate, we say so accurately."], ["Approved by you", "Nothing is published until you approve your biography, photo and contact settings."], ["Recognition is earned", "Awards and Who's Who selections are never tied to paid membership or sponsorship."], ["People make decisions", "Research tools can suggest candidates. A person reviews every one."]].map(r => `<div><b>${r[0]}</b><p>${r[1]}</p></div>`).join("")}</div></div></section>`;
}

/* ======================================================================
   ROUTER + GLOBAL BEHAVIOR
   ====================================================================== */

/* ---------- 2026 PROGRAM BOOKLET (designed by Morganne Norwood, Leo Operations) ----------
   Every page is shown whole (object-fit: contain): nothing in the booklet is ever cropped. */
const BOOK = {
  dir: "assets/booklet/2026/", n: 16, pdf: "assets/booklet/2026/HBCU-Achiever-Awards-2026-Program.pdf",
  labels: ["Cover", "Program", "Welcome", "About the Awards", "Frederica S. Wilson", "Amaris L. Johnson", "Brittany A. Holloman, Ph.D.", "Nathan “World Wide Nate” Fluellen", "Hamilton Grant", "Keisha Mulfort, J.D.", "Alan B. Williams", "Terrance Woodbury", "The HBCU Legacy", "About Vote Influencers", "Past Honorees", "Back cover"],
  honorees: { 5: "frederica-wilson", 6: "amaris-johnson", 7: "brittany-holloman", 8: "nathan-fluellen", 9: "hamilton-grant", 10: "keisha-mulfort", 11: "alan-williams", 12: "terrance-woodbury" }
};
const bookPage = n => `${BOOK.dir}p${String(n).padStart(2, "0")}.jpg`, bookThumb = n => `${BOOK.dir}t${String(n).padStart(2, "0")}.jpg`;
HA.bookletPageOf = slug => +Object.keys(BOOK.honorees).find(k => BOOK.honorees[k] === slug) || 0;
function bookletFeature() {
  const hs = Object.values(BOOK.honorees).map(s => bySlug[s]).filter(Boolean);
  return `
<section class="sec bk-feature"><div class="wrap bkf">
  <a class="bkf-cover rv" href="#/booklet" aria-label="Open the 2026 program booklet">
    <img src="${bookPage(1)}" alt="Cover of the 3rd Annual HBCU Achiever Awards program booklet, September 17, 2026" loading="lazy">
  </a>
  <div class="bkf-copy">
    <span class="kicker">The official program · 3rd Annual</span>
    <h2 class="h2">Turn the pages of <span class="it gold-text">the 2026 program.</span></h2>
    <p class="lede">The same booklet guests held in the room on September 17, 2026. Sixteen pages: the program, every Distinguished Honoree and their story, the HBCUs they represent, and the classes of 2024 and 2025.</p>
    <div class="bkf-faces">${hs.map(p => `<a href="#/booklet?page=${HA.bookletPageOf(p.slug)}" title="${esc(p.name)}">${av(p, 58, true)}</a>`).join("")}</div>
    <div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:30px"><a class="btn btn-gold" href="#/booklet">Read the booklet ${I.arrow}</a><a class="btn btn-ghost" href="#/awards">Meet the honorees</a></div>
  </div>
</div></section>`;
}
function vBooklet(params) {
  const hs = Object.entries(BOOK.honorees).map(([pg, s]) => [+pg, bySlug[s]]).filter(x => x[1]);
  return `
<section class="phead bk-head"><div class="wrap">
  <span class="kicker">HBCU Achiever Awards · September 17, 2026</span>
  <h1 class="h1">The 2026 <span class="it gold-text">program booklet.</span></h1>
  <p class="lede">Flip through the official program from the 3rd Annual HBCU Achiever Awards in Washington, D.C. Use the arrows, swipe, or jump straight to an honoree.</p>
</div></section>
<section class="bk-sec"><div class="wrap">
  <div class="bk-jump" role="navigation" aria-label="Jump to an honoree">
    ${hs.map(([pg, p]) => `<button data-go="${pg}">${av(p, 34)}<span>${esc(p.name.replace("Congresswoman ", ""))}</span></button>`).join("")}
  </div>
  <div class="bk-stage" id="bkStage" tabindex="0" aria-roledescription="booklet" aria-label="2026 program booklet">
    <button class="bk-nav prev" id="bkPrev" aria-label="Previous page">‹</button>
    <div class="bk-spread" id="bkSpread"></div>
    <button class="bk-nav next" id="bkNext" aria-label="Next page">›</button>
  </div>
  <div class="bk-bar">
    <span id="bkLabel" class="bk-label"></span>
    <span style="flex:1"></span>
    <a class="btn btn-ghost btn-sm" id="bkProfile" href="#/awards" hidden>View profile</a>
    <button class="btn btn-ghost btn-sm" id="bkFull">Full screen</button>
    <a class="btn btn-ghost btn-sm" href="${BOOK.pdf}" download>Download PDF</a>
  </div>
  <div class="bk-thumbs" id="bkThumbs">${Array.from({ length: BOOK.n }, (_, i) => `<button data-go="${i + 1}" aria-label="Page ${i + 1}: ${esc(BOOK.labels[i])}"><img src="${bookThumb(i + 1)}" alt="" loading="lazy"><span>${i + 1}</span></button>`).join("")}</div>
  <p class="note" style="margin-top:26px">Program booklet designed by Morganne Norwood. Presented by <a class="vi-link" href="https://voteinfluencers.com" target="_blank" rel="noopener">Vote Influencers</a>.</p>
</div></section>`;
}
function bindBooklet(params) {
  const stage = $("#bkStage"), spread = $("#bkSpread");
  const wide = () => innerWidth >= 900;
  // two-page mode pairs pages like the printed booklet: [1], [2,3], [4,5] … [14,15], [16]
  const pagesFor = n => !wide() || n === 1 || n === BOOK.n ? [n] : n % 2 === 0 ? [n, n + 1].filter(x => x < BOOK.n) : [n - 1, n];
  let cur = Math.min(BOOK.n, Math.max(1, +params.get("page") || 1)), dir = 0;
  const show = () => {
    const ps = pagesFor(cur); cur = ps[0];
    spread.className = "bk-spread" + (ps.length === 2 ? " two" : "") + (dir ? (dir > 0 ? " turn-next" : " turn-prev") : "");
    spread.innerHTML = ps.map(n => `<figure class="bk-page"><img src="${bookPage(n)}" alt="Program booklet page ${n}: ${esc(BOOK.labels[n - 1])}"></figure>`).join("");
    $("#bkLabel").innerHTML = `<b>${ps.length === 2 ? `Pages ${ps[0]}–${ps[1]}` : `Page ${ps[0]}`}</b> of ${BOOK.n} · ${ps.map(n => esc(BOOK.labels[n - 1])).join(" / ")}`;
    const hon = ps.map(n => BOOK.honorees[n]).filter(Boolean), pb = $("#bkProfile");
    pb.hidden = !hon.length;
    if (hon.length) { pb.href = "#/p/" + hon[0]; pb.textContent = hon.length > 1 ? "View honoree profiles" : `View ${bySlug[hon[0]].name.replace("Congresswoman ", "").replace(/,.*$/, "")}’s profile`; }
    if (hon.length > 1) pb.href = "#/awards";
    $("#bkPrev").disabled = ps[0] <= 1; $("#bkNext").disabled = ps[ps.length - 1] >= BOOK.n;
    $$("#bkThumbs button").forEach(b => b.classList.toggle("on", ps.includes(+b.dataset.go)));
    const tb = $(`#bkThumbs button[data-go="${ps[0]}"]`), tr = $("#bkThumbs");
    if (tb) tr.scrollTo({ left: tb.offsetLeft - tr.clientWidth / 2 + tb.clientWidth / 2, behavior: "smooth" });
    history.replaceState(null, "", `#/booklet?page=${ps[0]}`);
    [ps[ps.length - 1] + 1, ps[ps.length - 1] + 2].filter(n => n <= BOOK.n).forEach(n => { const i = new Image(); i.src = bookPage(n); });
  };
  const go = (n, d) => { dir = d ?? Math.sign(n - cur); cur = Math.min(BOOK.n, Math.max(1, n)); show(); };
  const step = d => { const ps = pagesFor(cur); go(d > 0 ? ps[ps.length - 1] + 1 : pagesFor(Math.max(1, ps[0] - 1))[0], d); };
  $("#bkPrev").onclick = () => step(-1); $("#bkNext").onclick = () => step(1);
  $$("[data-go]").forEach(b => b.onclick = () => { go(+b.dataset.go); if (b.closest(".bk-jump")) stage.scrollIntoView({ block: "center", behavior: "smooth" }); });
  const key = e => { if (e.target.closest?.("input,textarea,select")) return; if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
  document.addEventListener("keydown", key);
  let sx = null; stage.addEventListener("touchstart", e => sx = e.touches[0].clientX, { passive: true });
  stage.addEventListener("touchend", e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1); sx = null; });
  $("#bkFull").onclick = () => document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen?.();
  let lastWide = wide(); const rs = () => { if (wide() !== lastWide) { lastWide = wide(); dir = 0; show(); } };
  addEventListener("resize", rs);
  cleanup.push(() => { document.removeEventListener("keydown", key); removeEventListener("resize", rs); });
  show();
}
let cleanup = [];
function route() {
  cleanup.forEach(f => f && f()); cleanup = [];
  const [path, qs] = (location.hash.slice(1) || "/").split("?");
  const params = new URLSearchParams(qs || "");
  const parts = path.split("/").filter(Boolean);
  const r = parts[0] || "";
  const views = {
    "": () => [vHome(), bindHome], find: () => [vFind(params), bindFind], "whos-who": () => [vFind(params), bindFind], event: () => [vEvent(parts[1])], p: () => [vProfile(parts[1]), () => bindProfile(parts[1])],
    awards: () => [vAwards()], businesses: () => [vBusinesses(), bindBiz], events: () => [vEvents()], schools: () => [vSchools(), bindSchools],
    join: () => [vJoin(params), bindJoin], nominate: () => [vNominate(params), bindNominate], partners: () => [vPartners()], about: () => [vAbout()],
    booklet: () => [vBooklet(params), () => bindBooklet(params)],
    school: () => [vSchool(parts[1]), () => bindSchoolPages(parts[1])], class: () => [vClass(parts[1], parts[2]), () => bindSchoolPages(parts[1], parts[2])]
  };
  const ext = HA.ext && HA.ext[r];
  const [html, bind] = ext ? ext(parts, params) : (views[r] || views[""])();
  app.innerHTML = html; app.classList.remove("page-enter"); void app.offsetWidth; app.classList.add("page-enter");
  window.scrollTo({ top: 0, behavior: "instant" });
  const navR = { "whos-who": "find", p: "find", professions: "find", yearbook: "founding", school: "schools", class: "schools", event: "tour", events: "tour", me: "me" }[r] || r;
  $$(".links a,.mnav a").forEach(a => { const on = a.dataset.r === navR; a.classList.toggle("on", on); on ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); });
  const titles = { me: "My Profile", desk: "Talent Desk", login: "Sign in", find: "Find an Achiever", "whos-who": "Find an Achiever", founding: "The Founding 1,000", yearbook: "The Yearbook", tour: "National Networking Tour", premium: "Premium Membership", connect: "Achievers Connect", professions: "By Profession", awards: "Achiever Awards", businesses: "Business Directory", events: "Events", schools: "HBCU Schools", join: "Join", nominate: "Nominate", partners: "Partners", about: "About", booklet: "2026 Program Booklet", p: bySlug[parts[1]]?.name };
  document.title = (titles[r] ? titles[r] + " · " : "") + "HBCU Achievers";
  bind && bind();
  $$(".city").forEach(g => g.addEventListener("click", () => { location.hash = g.dataset.href || "#/find?city=" + encodeURIComponent(g.dataset.city); }));
  if (params.get("go")) { const t = document.getElementById(params.get("go")); t && setTimeout(() => t.scrollIntoView({ behavior: "smooth" }), 60); }
  HA.F.afterRoute(r);
  reveal();
}
function bindHome() {
  const cv = $("#heroCv"); cleanup.push(constellation(cv, { n: innerWidth < 760 ? 40 : 80 }));
  $("#heroSearch").addEventListener("submit", e => { e.preventDefault(); const q = String(new FormData(e.target).get("q") || "").trim(); location.hash = "#/find?q=" + encodeURIComponent(q) + (looksLikeQuestion(q) ? "&ask=1" : ""); });
  $$("[data-rail]").forEach(b => b.addEventListener("click", () => $("#rail").scrollBy({ left: +b.dataset.rail * 320, behavior: "smooth" })));
  const st = $("#stack"), c1 = $(".pcard.c1", st);
  const tilt = e => { const r = st.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; c1.style.transform = `translateX(-50%) rotateY(${x * 18 - 4}deg) rotateX(${-y * 12 + 2}deg)`; };
  st.addEventListener("mousemove", tilt); st.addEventListener("mouseleave", () => c1.style.transform = "");
}
function bindBiz() { const go = () => { const q = $("#bQ").value.toLowerCase(), c = $("#bC").value, s = $("#bS").value, r = $("#bR").value; $("#bizList").innerHTML = allBiz().filter(b => (!q || [b.name, b.category, b.city, b.state, b.blurb, b.services, b.service_area, (b.person || {}).name, b.owner_name].join(" ").toLowerCase().includes(q)) && (!c || HA.catName(b.category) === c) && (!s || (b.school || (b.person || {}).school) === s) && (!r || bizTag(b) === r)).map(HA.bizCard).join("") || `<p class="empty-sm">No business matches yet.</p>`; }; ["#bQ", "#bC", "#bS", "#bR"].forEach(i => $(i).addEventListener("input", go)); }
function bindSchools() { renderSchools(); $("#sQ").addEventListener("input", renderSchools); $("#sSt").addEventListener("change", renderSchools); }

/* reveal on scroll */
let io;
function reveal() {
  io && io.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
  $$(".rv:not(.in)").forEach((el, i) => { el.style.transitionDelay = (i % 6) * 60 + "ms"; io.observe(el); });
}

/* toast */
let tt;
function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2600); }

/* delegated actions */
document.addEventListener("click", e => {
  const c = e.target.closest("[data-connect]");
  if (c && HA.act && HA.act.connect) { e.preventDefault(); HA.act.connect(c.dataset.connect, c); return; }
  if (c) { e.preventDefault(); c.classList.add("on"); c.innerHTML = "✓ Requested"; c.disabled = true; toast(`Connection request queued for ${bySlug[c.dataset.connect]?.name || "this achiever"}. Live at launch.`); return; }
  const k = e.target.closest("[data-kudos]");
  if (k) { const on = k.classList.toggle("on"); const s = $("span", k); s.textContent = +k.dataset.kudos + (on ? 1 : 0); return; }
  const en = e.target.closest("[data-endorse]");
  if (en) { if (!en.classList.contains("on")) { en.classList.add("on"); const n = parseInt(en.textContent.replace("+", "")) || 0; en.textContent = "+" + (n + 1); toast("Endorsed."); } return; }
  if (e.target.closest("[data-gate]") && HA.act && HA.act.gate) { e.preventDefault(); HA.act.gate(e.target.closest("[data-gate]")); return; }
  if (e.target.closest("[data-gate]")) { e.preventDefault(); toast("Members-only. Claim your profile to post, message and mentor."); return; }
  if (e.target.closest("[data-notify]")) { HA.F.ask("tour_notify"); return; }
  const sh = e.target.closest("[data-share]");
  if (sh) { const url = HA.A ? HA.A.pageUrl(sh.dataset.share) : location.href.split("#")[0] + "#/p/" + sh.dataset.share; (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => toast("Profile link copied."), () => toast(url)); return; }
  if (e.target.closest("[data-recap]")) { openRecap(); return; }
  if (e.target.id === "vmodal") closeRecap();
  if (e.target.closest(".drawer a")) closeDrawer();
});

/* recap modal (Drive preview) */
function openRecap() { $("#vbox").innerHTML = `<iframe src="${RECAP}" allow="autoplay; fullscreen" allowfullscreen style="position:absolute;inset:0;width:100%;height:100%;border:0"></iframe>`; $("#vmodal").classList.add("open"); }
function closeRecap() { $("#vmodal").classList.remove("open"); $("#vbox").innerHTML = ""; }

/* nav */
const nav = $("#nav");
addEventListener("scroll", () => nav.classList.toggle("solid", scrollY > 30), { passive: true });
const drawer = $("#drawer");
const closeDrawer = () => { drawer.classList.remove("open"); drawer.setAttribute("aria-hidden", "true"); };
$("#burger").addEventListener("click", () => { drawer.classList.add("open"); drawer.setAttribute("aria-hidden", "false"); });
$("#dClose").addEventListener("click", closeDrawer);

/* card spotlight */
document.addEventListener("pointermove", e => { const c = e.target.closest(".acard"); if (c) { const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); } });

/* command palette */
const ck = $("#cmdk"), kIn = $("#kIn"), kRes = $("#kRes"); let sel = 0, hits = [];
const openK = () => { ck.classList.add("open"); kIn.value = ""; renderK(); setTimeout(() => kIn.focus(), 30); };
const closeK = () => ck.classList.remove("open");
function renderK() {
  const q = kIn.value.toLowerCase().trim();
  const ask = looksLikeQuestion(q) && !HA.askOff ? [{ href: "#/find?q=" + encodeURIComponent(kIn.value.trim()) + "&ask=1", html: `<span class="mk ask-mk">${SPARK}</span><span><b>Ask the Yearbook</b><small>“${esc(kIn.value.trim())}”</small></span>` }] : [];
  const ppl = (q ? smartSearch(q).res : P).slice(0, ask.length ? 6 : 7).map(p => ({ href: "#/p/" + p.slug, html: `${av(p, 38)}<span><b>${esc(p.name)}</b><small>${esc(p.headline)}</small></span>` }));
  const sch = q ? HA.schools.filter(s => [s.name, ...(s.aliases || [])].join("|").toLowerCase().includes(q)).slice(0, 3).map(s => ({ href: schoolUrl(s), html: `<span class="mk" style="width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:var(--burg);color:var(--gold-2)">${I.cap.replace("<svg", '<svg width="18" height="18"')}</span><span><b>${esc(s.name)}</b><small>${esc(s.city)}, ${s.st} · see achievers</small></span>` })) : [];
  hits = ask.concat(ppl, sch); sel = 0;
  kRes.innerHTML = hits.map((h, i) => `<a href="${h.href}" class="${i ? "" : "sel"}">${h.html}</a>`).join("") || `<div style="padding:20px;color:var(--mute)">No matches. <a href="#/nominate" style="color:var(--gold-2)">Nominate someone?</a></div>`;
}
kIn.addEventListener("input", renderK);
kIn.addEventListener("keydown", e => {
  const as = $$("a", kRes);
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + as.length) % as.length; as.forEach((a, i) => a.classList.toggle("sel", i === sel)); }
  if (e.key === "Enter" && as[sel]) { location.hash = as[sel].getAttribute("href"); closeK(); }
});
kRes.addEventListener("click", e => { if (e.target.closest("a")) closeK(); });
ck.addEventListener("click", e => { if (e.target === ck) closeK(); });
$("#kOpen").addEventListener("click", openK);
addEventListener("keydown", e => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); ck.classList.contains("open") ? closeK() : openK(); }
  if (e.key === "Escape") { closeK(); closeRecap(); closeDrawer(); }
});

$("#yr").textContent = new Date().getFullYear();
addEventListener("hashchange", route);
Object.assign(HA.ui = HA.ui || {}, { netMap, av, esc, yCard, aCard, I, seal, toast, route, bySlug, P, qr, loc, constellation, reveal, cleanup: () => cleanup });
(HA.boot ? HA.boot().catch(e => console.warn("backend offline", e)) : Promise.resolve()).finally(route);
})();
