/* HBCU Achievers · profile v2
   Achiever Card (holographic, flippable, downloadable), Photo Story, Featured work, links,
   and the member-side editor for all of it. Faces are never cropped: gallery and featured images
   keep their natural shape; the card photo is positioned by the member. */
(() => {
const U = () => HA.ui;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------- themes ---------- */
const THEMES = {
  crimson: { name: "Crimson", a: "#7a1530", b: "#12070a", foil: "#ecd39c" },
  gold: { name: "Gold", a: "#8b6a2b", b: "#120d06", foil: "#fff0c8" },
  onyx: { name: "Onyx", a: "#34343a", b: "#050506", foil: "#e4e4ec" },
  royal: { name: "Royal", a: "#1f3474", b: "#060a18", foil: "#ecd39c" },
  emerald: { name: "Emerald", a: "#115440", b: "#03110c", foil: "#ecd39c" },
  orchid: { name: "Orchid", a: "#5b1f6e", b: "#0d0612", foil: "#f3d6ff" }
};
const theme = p => THEMES[p.cardTheme] || THEMES.crimson;
const themeVars = p => { const t = theme(p); return `--a:${t.a};--b:${t.b};--foil:${t.foil}`; };

/* ---------- small helpers ---------- */
/* clean share links: /p/<slug>/ carries that person's link preview, then opens #/p/<slug> */
const SITE = "https://hbcuachievers.com";
const pageUrl = slug => SITE + "/p/" + slug + "/";
const cardUrl = slug => SITE + "/card/" + slug + "/";
const no = p => "No. " + String(p.memberNo || 0).padStart(4, "0");
const stamp = p => p.honoree ? [String(p.honoree), "Honoree"] : p.founder ? ["Est.", "Founder"] : p.real ? ["HBCU", "Verified"] : ["HBCU", "Member"];
const schoolLine = p => [p.school, p.cls ? "Class of " + p.cls : ""].filter(Boolean).join(" · ");
const cardPhoto = p => p.cardPhoto || p.photo || "";
const ytId = u => (String(u || "").match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
const KINDS = {
  article: ["Article", "Read"], press: ["Press", "Read"], video: ["Video", "Watch"], podcast: ["Podcast", "Listen"],
  book: ["Book", "See the book"], tv: ["On screen", "Watch"], award: ["Award", "See it"], talk: ["Talk", "Watch"], website: ["Website", "Visit"]
};
const SOCIAL = {
  site: ["Website", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18"/></svg>'],
  linkedin: ["LinkedIn", '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM9.5 9.5h3.8v1.6h.1c.5-1 1.8-2 3.8-2 4 0 4.8 2.6 4.8 6V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/></svg>'],
  instagram: ["Instagram", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>'],
  x: ["X", '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z"/></svg>'],
  youtube: ["YouTube", '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 8.2s-.2-1.5-.8-2.1c-.8-.8-1.7-.8-2.1-.9C16.2 5 12 5 12 5s-4.2 0-7.1.2c-.4.1-1.3.1-2.1.9-.6.6-.8 2.1-.8 2.1S2 9.9 2 11.6v1.6c0 1.7.2 3.4.2 3.4s.2 1.5.8 2.1c.8.8 1.9.8 2.4.9 1.7.2 6.6.2 6.6.2s4.2 0 7.1-.2c.4-.1 1.3-.1 2.1-.9.6-.6.8-2.1.8-2.1s.2-1.7.2-3.4v-1.6c0-1.7-.2-3.4-.2-3.4zM10 14.6V8.9l5.4 2.9z"/></svg>'],
  tiktok: ["TikTok", '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16.6 3c.4 2.2 1.8 3.7 4 3.9v3.1c-1.5.1-2.8-.4-4-1.2v6.3c0 3.5-2.6 5.9-5.8 5.9A5.6 5.6 0 0 1 5.2 15c0-3.4 3-6 6.5-5.5v3.2c-1.6-.4-3.3.6-3.3 2.4 0 1.4 1.1 2.4 2.4 2.4 1.5 0 2.5-1 2.5-2.9V3z"/></svg>'],
  facebook: ["Facebook", '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 8.5V6.8c0-.8.5-1 1-1h2.4V2.1L14.6 2C11.4 2 10.6 4.4 10.6 6v2.5H8v3.7h2.6V22H14v-9.8h3l.4-3.7z"/></svg>']
};
const href = u => !u ? "" : /^https?:\/\//i.test(u) ? u : "https://" + u.replace(/^@/, "");
const socialHref = (k, v) => {
  if (!v) return ""; if (/^https?:\/\//i.test(v)) return v;
  const h = v.replace(/^@/, "");
  return { instagram: "https://instagram.com/" + h, x: "https://x.com/" + h, tiktok: "https://tiktok.com/@" + h, youtube: "https://youtube.com/@" + h, facebook: "https://facebook.com/" + h }[k] || href(v);
};

/* ---------- real, scannable QR (qrcode-generator) ---------- */
function qrSVG(text, fg = "#0a0809") {
  if (!window.qrcode) return `<svg viewBox="0 0 10 10"></svg>`;
  const q = qrcode(0, "M"); q.addData(text); q.make();
  const n = q.getModuleCount(); let d = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return `<svg viewBox="-1 -1 ${n + 2} ${n + 2}" shape-rendering="crispEdges" aria-label="QR code to this profile"><path d="${d}" fill="${fg}"/></svg>`;
}
const qrModules = text => { const q = qrcode(0, "M"); q.addData(text); q.make(); return q; };

/* ---------- THE ACHIEVER CARD ---------- */
function cardHTML(p, o = {}) {
  const [s1, s2] = stamp(p);
  const legacy = (p.legacy || []).filter(l => l[1]);
  const stats = [[legacy.length, "Milestones"], [(p.honors || []).length + (p.honoree ? 1 : 0), "Honors"], [(p.media || []).length, "Photos"]].filter(s => s[0] > 0).slice(0, 3);
  const photo = cardPhoto(p);
  const hi = legacy.slice(-4).reverse();
  return `
<div class="ac3d${o.cls ? " " + o.cls : ""}" data-card="${esc(p.slug)}" style="${themeVars(p)}${o.w ? `;--w:${o.w}px` : ""}" tabindex="0" role="button" aria-label="${esc(p.name)}'s Achiever Card. Press to flip.">
 <div class="ac-flip">
  <div class="ac-face ac-front">
    ${photo ? `<img class="ac-photo" src="${esc(photo)}" alt="" style="object-position:${esc(p.cardPos || "50% 22%")}" draggable="false">` : `<div class="ac-mono">${esc(p.initials || "")}</div>`}
    <div class="ac-shade"></div><div class="ac-holo"></div><div class="ac-spark"></div><div class="ac-glare"></div>
    <div class="ac-frame"></div>
    <div class="ac-top"><span class="ac-brand"><svg><use href="#crest"/></svg>HBCU Achievers</span><span class="ac-no">${no(p)}</span></div>
    <div class="ac-stamp"><svg viewBox="0 0 100 100"><defs><path id="acArc" d="M50 50m-36 0a36 36 0 1 1 72 0a36 36 0 1 1-72 0"/></defs><text><textPath href="#acArc">HBCU ACHIEVERS · LEGACY · EXCELLENCE ·</textPath></text></svg><b>${esc(s1)}</b><small>${esc(s2)}</small></div>
    <div class="ac-bot">
      <div class="ac-school">${esc(schoolLine(p) || "The HBCU family")}</div>
      <div class="ac-name">${esc(p.name)}</div>
      <div class="ac-head">${esc(p.headline || "")}</div>
      <div class="ac-row">${stats.map(s => `<span><b>${s[0]}</b><small>${s[1]}</small></span>`).join("")}<div class="ac-qr">${qrSVG(pageUrl(p.slug))}</div></div>
    </div>
  </div>
  <div class="ac-face ac-back">
    <div class="ac-holo"></div><div class="ac-glare"></div><div class="ac-frame"></div>
    <svg class="ac-crest"><use href="#crest"/></svg>
    <div class="ac-top"><span class="ac-brand">The Legacy Line</span><span class="ac-no">${no(p)}</span></div>
    <div class="ac-back-in">
      <div class="ac-tl">${hi.length ? hi.map(l => `<div><i>${esc(/^\d{4}$/.test(l[0]) ? l[0] : l[3] || l[0])}</i><b>${esc(l[1])}</b></div>`).join("") : `<div><i>Now</i><b>${esc(p.headline || "Building a legacy")}</b></div>`}</div>
      ${p.greek ? `<div class="ac-org">${esc(p.greek)}</div>` : ""}
      <div class="ac-bigqr">${qrSVG(pageUrl(p.slug))}</div>
      <div class="ac-scan">Scan to open ${esc((p.name || "").split(" ")[0])}'s page</div>
      <div class="ac-url">hbcuachievers.com</div>
    </div>
  </div>
 </div>
</div>`;
}

/* tilt, shine and flip; works with mouse, touch and (on the card page) the phone's gyroscope */
function bindCards(root = document) {
  $$(".ac3d", root).forEach(c => {
    if (c._bound) return; c._bound = true;
    const set = (x, y) => { // x,y in 0..1
      c.style.setProperty("--ry", ((x - .5) * 26).toFixed(2)); c.style.setProperty("--rx", ((.5 - y) * 20).toFixed(2));
      c.style.setProperty("--px", (x * 100).toFixed(1) + "%"); c.style.setProperty("--py", (y * 100).toFixed(1) + "%");
      c.style.setProperty("--gx", (x * 100).toFixed(1) + "%"); c.style.setProperty("--gy", (y * 100).toFixed(1) + "%");
      c.style.setProperty("--o", (Math.min(1, Math.hypot(x - .5, y - .5) * 2.2)).toFixed(2));
    };
    c._set = set;
    c.addEventListener("pointermove", e => { if (c.classList.contains("dragging")) return; const r = c.getBoundingClientRect(); c.classList.add("live"); set((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });
    c.addEventListener("pointerleave", () => { c.classList.remove("live"); ["--rx", "--ry", "--o"].forEach(k => c.style.removeProperty(k)); });
    let downAt = 0, dx = 0, dy = 0;
    c.addEventListener("pointerdown", e => { downAt = Date.now(); dx = e.clientX; dy = e.clientY; });
    c.addEventListener("click", e => { if (c.dataset.noflip || Date.now() - downAt > 400 || Math.hypot(e.clientX - dx, e.clientY - dy) > 8) return; c.classList.toggle("flipped"); });
    c.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); c.classList.toggle("flipped"); } });
  });
}

/* ---------- card as an image: 4:5.6 card or 9:16 story ---------- */
const loadImg = src => new Promise(res => { if (!src) return res(null); const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
function coverDraw(ctx, img, x, y, w, h, pos = "50% 22%") {
  const [px, py] = pos.split(" ").map(v => parseFloat(v) / 100);
  const s = Math.max(w / img.width, h / img.height), sw = w / s, sh = h / s;
  ctx.drawImage(img, (img.width - sw) * (isNaN(px) ? .5 : px), (img.height - sh) * (isNaN(py) ? .22 : py), sw, sh, x, y, w, h);
}
function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function wrap(ctx, text, maxW, maxLines) {
  const words = String(text || "").split(/\s+/); const lines = []; let cur = "";
  for (const w of words) { const t = cur ? cur + " " + w : w; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) { lines.length = maxLines; let l = lines[maxLines - 1]; while (ctx.measureText(l + "…").width > maxW && l.length) l = l.slice(0, -1); lines[maxLines - 1] = l.trimEnd() + "…"; }
  return lines;
}
async function drawCard(ctx, p, X, Y, W, H, photo) {
  const t = theme(p), k = W / 1000, R = 56 * k;
  ctx.save(); rrect(ctx, X, Y, W, H, R); ctx.clip();
  let g = ctx.createLinearGradient(X, Y, X + W * .4, Y + H); g.addColorStop(0, t.a); g.addColorStop(1, t.b); ctx.fillStyle = g; ctx.fillRect(X, Y, W, H);
  if (photo) coverDraw(ctx, photo, X, Y, W, H, p.cardPos);
  g = ctx.createLinearGradient(0, Y, 0, Y + H);
  g.addColorStop(0, "rgba(0,0,0,.5)"); g.addColorStop(.17, "rgba(0,0,0,0)"); g.addColorStop(.42, "rgba(0,0,0,0)"); g.addColorStop(.66, hexA(t.b, .88)); g.addColorStop(1, t.b);
  ctx.fillStyle = g; ctx.fillRect(X, Y, W, H);
  g = ctx.createLinearGradient(X, Y, X + W, Y + H); g.addColorStop(.3, "rgba(255,255,255,0)"); g.addColorStop(.42, "rgba(255,220,240,.10)"); g.addColorStop(.5, "rgba(200,240,255,.12)"); g.addColorStop(.58, "rgba(255,245,190,.10)"); g.addColorStop(.7, "rgba(255,255,255,0)");
  ctx.fillStyle = g; ctx.fillRect(X, Y, W, H);
  ctx.restore();
  // frame
  ctx.strokeStyle = hexA(t.foil, .75); ctx.lineWidth = 2.5 * k; rrect(ctx, X + 32 * k, Y + 32 * k, W - 64 * k, H - 64 * k, 44 * k); ctx.stroke();
  ctx.strokeStyle = hexA(t.foil, .3); ctx.lineWidth = 1.5 * k; rrect(ctx, X + 44 * k, Y + 44 * k, W - 88 * k, H - 88 * k, 36 * k); ctx.stroke();
  // top line
  ctx.fillStyle = t.foil; ctx.textBaseline = "middle";
  ctx.font = `600 ${27 * k}px "IBM Plex Mono", monospace`; ctx.letterSpacing = `${6 * k}px`;
  ctx.fillText("HBCU ACHIEVERS", X + 98 * k, Y + 96 * k);
  ctx.textAlign = "right"; ctx.fillText(no(p).toUpperCase(), X + W - 76 * k, Y + 96 * k); ctx.textAlign = "left";
  ctx.beginPath(); ctx.arc(X + 70 * k, Y + 96 * k, 9 * k, 0, 7); ctx.fill();
  // stamp
  const [s1, s2] = stamp(p), cx = X + W - 150 * k, cy = Y + 230 * k, sr = 84 * k;
  g = ctx.createRadialGradient(cx - 20 * k, cy - 24 * k, 4 * k, cx, cy, sr); g.addColorStop(0, "#fff6d8"); g.addColorStop(.55, t.foil); g.addColorStop(1, shade(t.foil, -.35));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, sr, 0, 7); ctx.fill();
  ctx.strokeStyle = hexA(t.b, .5); ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.arc(cx, cy, sr - 12 * k, 0, 7); ctx.stroke();
  ctx.fillStyle = t.b; ctx.textAlign = "center"; ctx.letterSpacing = "0px";
  ctx.font = `600 ${40 * k}px Fraunces, Georgia, serif`; ctx.fillText(s1, cx, cy - 10 * k);
  ctx.font = `700 ${17 * k}px "IBM Plex Mono", monospace`; ctx.letterSpacing = `${3 * k}px`; ctx.fillText(s2.toUpperCase(), cx, cy + 28 * k); ctx.textAlign = "left";
  // bottom block, laid out from the bottom up
  const L = X + 76 * k, Rr = X + W - 76 * k;
  const qs = 176 * k, qy = Y + H - 76 * k - qs, qx = Rr - qs;
  ctx.fillStyle = "#f4ecdd"; rrect(ctx, qx, qy, qs, qs, 22 * k); ctx.fill();
  const q = qrModules(pageUrl(p.slug)), n = q.getModuleCount(), cell = (qs - 26 * k) / n;
  ctx.fillStyle = "#0a0809"; for (let yy = 0; yy < n; yy++) for (let xx = 0; xx < n; xx++) if (q.isDark(yy, xx)) ctx.fillRect(qx + 13 * k + xx * cell, qy + 13 * k + yy * cell, cell + .5, cell + .5);
  const legacy = (p.legacy || []).filter(l => l[1]);
  const stats = [[legacy.length, "MILESTONES"], [(p.honors || []).length + (p.honoree ? 1 : 0), "HONORS"], [(p.media || []).length, "PHOTOS"]].filter(s => s[0] > 0).slice(0, 3);
  let sx = L; stats.forEach(s => {
    ctx.fillStyle = t.foil; ctx.font = `500 ${64 * k}px Fraunces, Georgia, serif`; ctx.letterSpacing = "0px"; ctx.fillText(String(s[0]), sx, qy + qs - 52 * k);
    ctx.fillStyle = "rgba(244,236,221,.62)"; ctx.font = `600 ${18 * k}px "IBM Plex Mono", monospace`; ctx.letterSpacing = `${3 * k}px`; ctx.fillText(s[1], sx, qy + qs - 8 * k);
    sx += Math.max(ctx.measureText(s[1]).width, 70 * k) + 46 * k;
  });
  ctx.strokeStyle = hexA(t.foil, .35); ctx.lineWidth = 1.5 * k; ctx.beginPath(); ctx.moveTo(L, qy - 30 * k); ctx.lineTo(Rr, qy - 30 * k); ctx.stroke();
  ctx.fillStyle = "rgba(244,236,221,.86)"; ctx.font = `500 ${34 * k}px Manrope, system-ui, sans-serif`; ctx.letterSpacing = "0px";
  const hl = wrap(ctx, p.headline, Rr - L, 2); let by = qy - 62 * k - (hl.length - 1) * 46 * k;
  hl.forEach((l, i) => ctx.fillText(l, L, by + i * 46 * k));
  ctx.fillStyle = "#fff"; ctx.font = `500 ${96 * k}px Fraunces, Georgia, serif`;
  const nl = wrap(ctx, p.name, Rr - L, 2); const ny = by - 82 * k - (nl.length - 1) * 96 * k;
  nl.forEach((l, i) => ctx.fillText(l, L, ny + i * 96 * k));
  ctx.fillStyle = t.foil; ctx.font = `600 ${26 * k}px "IBM Plex Mono", monospace`; ctx.letterSpacing = `${4 * k}px`;
  ctx.fillText(wrap(ctx, (schoolLine(p) || "The HBCU family").toUpperCase(), Rr - L, 1)[0], L, ny - 84 * k);
  ctx.letterSpacing = "0px";
}
function hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
function shade(h, f) { const n = parseInt(h.slice(1), 16); const c = v => Math.max(0, Math.min(255, Math.round(v + v * f))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; }
async function renderPNG(p, fmt = "card") {
  await Promise.all(['500 96px Fraunces', '600 26px "IBM Plex Mono"', '500 34px Manrope'].map(f => document.fonts.load(f).catch(() => {})));
  const photo = await loadImg(cardPhoto(p));
  const cv = document.createElement("canvas"), ctx = cv.getContext("2d");
  if (fmt === "story") {
    cv.width = 1080; cv.height = 1920; const t = theme(p);
    ctx.fillStyle = t.b; ctx.fillRect(0, 0, 1080, 1920);
    if (photo) { ctx.filter = "blur(46px) brightness(.45) saturate(1.2)"; coverDraw(ctx, photo, -80, -80, 1240, 2080, p.cardPos); ctx.filter = "none"; }
    const g = ctx.createLinearGradient(0, 0, 0, 1920); g.addColorStop(0, hexA(t.b, .2)); g.addColorStop(1, hexA(t.b, .9)); ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
    ctx.fillStyle = t.foil; ctx.textAlign = "center"; ctx.font = '600 30px "IBM Plex Mono", monospace'; ctx.letterSpacing = "9px"; ctx.fillText("HBCU ACHIEVERS", 540, 190);
    ctx.font = 'italic 400 44px Fraunces, Georgia, serif'; ctx.letterSpacing = "0px"; ctx.fillStyle = "#f4ecdd"; ctx.fillText("The living yearbook of the HBCU family", 540, 260);
    ctx.textAlign = "left";
    ctx.shadowColor = "rgba(0,0,0,.6)"; ctx.shadowBlur = 80; ctx.shadowOffsetY = 40; ctx.fillStyle = "#000"; rrect(ctx, 100, 330, 880, 1232, 50); ctx.fill(); ctx.shadowColor = "transparent";
    await drawCard(ctx, p, 100, 330, 880, 1232, photo);
    ctx.textAlign = "center"; ctx.fillStyle = t.foil; ctx.font = '600 30px "IBM Plex Mono", monospace'; ctx.letterSpacing = "6px"; ctx.fillText("SCAN THE CODE OR VISIT", 540, 1690);
    ctx.fillStyle = "#fff"; ctx.font = '500 58px Fraunces, Georgia, serif'; ctx.letterSpacing = "0px"; ctx.fillText("hbcuachievers.com", 540, 1772); ctx.textAlign = "left";
  } else { cv.width = 1000; cv.height = 1400; await drawCard(ctx, p, 0, 0, 1000, 1400, photo); }
  return new Promise(r => cv.toBlob(r, "image/png"));
}
async function downloadCard(p, fmt) {
  U().toast("Rendering your card…");
  let blob; try { blob = await renderPNG(p, fmt); } catch (e) { console.warn(e); }
  if (!blob) return U().toast("Couldn’t render the image. Try again.");
  const name = `${p.slug}-achiever-card${fmt === "story" ? "-story" : ""}.png`;
  const file = new File([blob], name, { type: "image/png" });
  if (navigator.canShare && matchMedia("(pointer:coarse)").matches && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: `${p.name} · HBCU Achievers`, text: cardUrl(p.slug) }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

/* ---------- PHOTO STORY ---------- */
function galleryHTML(p, limit) {
  const all = p.media || []; if (!all.length) return "";
  const items = limit ? all.slice(0, limit) : all;
  return `<div class="ms" data-lbset="${esc(p.slug)}">${items.map((m, i) => `<figure class="ms-i" data-lb="${i}"><img src="${esc(m.url)}" alt="${esc(m.caption || p.name)}" loading="lazy"${m.w && m.h ? ` width="${m.w}" height="${m.h}"` : ""}>${m.caption || m.year ? `<figcaption>${m.year ? `<i>${esc(m.year)}</i>` : ""}${esc(m.caption)}</figcaption>` : ""}</figure>`).join("")}</div>`;
}
function photosPane(p) {
  const years = [...new Set((p.media || []).map(m => m.year).filter(Boolean))].sort();
  return `<div class="panel"><div class="row-between"><h3>Photo story <span class="mono">${(p.media || []).length} photos</span></h3></div>
    ${years.length > 1 ? `<div class="yr-chips" data-years="${esc(p.slug)}"><button class="on" data-yr="">All years</button>${years.map(y => `<button data-yr="${esc(y)}">${esc(y)}</button>`).join("")}</div>` : ""}
    <div id="msAll">${galleryHTML(p)}</div></div>`;
}

/* photos for one Legacy Line milestone: same year; when several milestones share a year,
   only photos whose caption names that milestone (e.g. "Abrams" vs "Gillum") */
const STOP = new Set("for the and of at in on with from president governor congress university college lieutenant campaign senate house state states national with that this from were into over year years where would their primary general election elections democratic democrats republican historic win won".split(" "));
const yearOf = l => l[3] || (/^\d{4}$/.test(l[0]) ? l[0] : "");
function photosFor(p, l, legacy) {
  const y = yearOf(l);
  if (!y) { const tw = (l[1] || "").toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3 && !STOP.has(w));
    return tw.length ? (p.media || []).map((m, i) => [m, i]).filter(([m]) => tw.every(w => (m.caption || "").toLowerCase().includes(w))).slice(0, 4) : []; }
  const pool = (p.media || []).map((m, i) => [m, i]).filter(([m]) => m.year === y);
  const shared = legacy.filter(x => yearOf(x) === y).length > 1;
  if (!shared) return pool.slice(0, 4);
  const words = ((l[1] || "") + " " + (l[2] || "")).toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3 && !STOP.has(w));
  return pool.filter(([m]) => words.some(w => (m.caption || "").toLowerCase().includes(w))).slice(0, 4);
}

/* ---------- FEATURED ---------- */
function featCard(f, i, slug) {
  const [label, verb] = KINDS[f.kind] || KINDS.article;
  const yt = ytId(f.url), img = f.image_url || (yt ? `https://img.youtube.com/vi/${yt}/hqdefault.jpg` : "");
  const media = img
    ? `<img class="bg" src="${esc(img)}" alt="" loading="lazy"><img class="fg" src="${esc(img)}" alt="" loading="lazy">`
    : `<div class="fc-type"><span>${esc(f.outlet || label)}</span></div>`;
  const tag = yt ? `button type="button" data-play="${yt}"` : f.url ? `a href="${esc(href(f.url))}" target="_blank" rel="noopener"` : "div";
  const close = tag.split(" ")[0];
  return `<${tag} class="fc fc-${esc(f.kind)}"><div class="fc-media">${media}<span class="fc-kind">${label}</span>${yt || f.kind === "video" ? `<span class="fc-play">${U().I.play}</span>` : ""}</div>
    <div class="fc-body"><div class="fc-meta">${[f.outlet, f.date].filter(Boolean).map(esc).join(" · ")}</div><b>${esc(f.title)}</b>${f.blurb ? `<p>${esc(f.blurb)}</p>` : ""}${yt || f.url ? `<span class="fc-cta">${verb} →</span>` : ""}</div></${close}>`;
}
const featHTML = (p, limit) => { const f = p.features || []; return f.length ? `<div class="fcs">${(limit ? f.slice(0, limit) : f).map((x, i) => featCard(x, i, p.slug)).join("")}</div>` : ""; };

/* ---------- LINKS ---------- */
function linksHTML(p) {
  const s = Object.assign({}, p.socials || {});
  if (p.linkedin && !s.linkedin) s.linkedin = p.linkedin;
  const ks = Object.keys(SOCIAL).filter(k => s[k]);
  return ks.length ? `<div class="soc">${ks.map(k => `<a href="${esc(socialHref(k, s[k]))}" target="_blank" rel="noopener" aria-label="${SOCIAL[k][0]}" title="${SOCIAL[k][0]}">${SOCIAL[k][1]}</a>`).join("")}</div>` : "";
}

/* ---------- LIGHTBOX ---------- */
let lb;
function lightbox(items, start = 0) {
  lb && lb.remove();
  lb = document.createElement("div"); lb.className = "lbx"; let i = start;
  lb.innerHTML = `<button class="lbx-x" aria-label="Close">×</button><button class="lbx-p" aria-label="Previous">‹</button><button class="lbx-n" aria-label="Next">›</button><div class="lbx-stage"></div><div class="lbx-cap"></div><div class="lbx-ct mono"></div>`;
  document.body.appendChild(lb); document.body.style.overflow = "hidden";
  const draw = () => {
    const it = items[i];
    $(".lbx-stage", lb).innerHTML = it.embed ? `<div class="lbx-vid"><iframe src="https://www.youtube-nocookie.com/embed/${it.embed}?autoplay=1&rel=0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe></div>` : `<img src="${esc(it.src)}" alt="">`;
    $(".lbx-cap", lb).innerHTML = it.cap ? `${it.year ? `<i>${esc(it.year)}</i>` : ""}${esc(it.cap)}` : "";
    $(".lbx-ct", lb).textContent = items.length > 1 ? `${i + 1} / ${items.length}` : "";
    $(".lbx-p", lb).hidden = $(".lbx-n", lb).hidden = items.length < 2;
  };
  const go = d => { i = (i + d + items.length) % items.length; draw(); };
  const close = () => { lb.remove(); lb = null; document.body.style.overflow = ""; removeEventListener("keydown", key); };
  const key = e => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); };
  lb.addEventListener("click", e => { if (e.target.closest(".lbx-x") || e.target === lb || e.target.classList.contains("lbx-stage")) close(); if (e.target.closest(".lbx-p")) go(-1); if (e.target.closest(".lbx-n")) go(1); });
  let sx = 0; lb.addEventListener("touchstart", e => sx = e.touches[0].clientX, { passive: true }); lb.addEventListener("touchend", e => { const d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) go(d < 0 ? 1 : -1); });
  addEventListener("keydown", key); draw();
}
document.addEventListener("click", e => {
  const f = e.target.closest("[data-lb]");
  if (f) { const set = f.closest("[data-lbset]"); const p = set && U().bySlug[set.dataset.lbset]; if (!p) return;
    const figs = $$("[data-lb]", set), vis = figs.some(x => x.hidden) ? figs.filter(x => !x.hidden).map(x => +x.dataset.lb) : p.media.map((m, n) => n);
    lightbox(vis.map(n => ({ src: p.media[n].url, cap: p.media[n].caption, year: p.media[n].year })), vis.indexOf(+f.dataset.lb)); return; }
  const pl = e.target.closest("[data-play]"); if (pl) { e.preventDefault(); lightbox([{ embed: pl.dataset.play }]); return; }
  const y = e.target.closest("[data-yr]");
  if (y) { const wrap = y.closest("[data-years]"); $$("[data-yr]", wrap).forEach(b => b.classList.toggle("on", b === y)); const p = U().bySlug[wrap.dataset.years];
    $$("#msAll [data-lb]").forEach(fig => fig.hidden = !!y.dataset.yr && p.media[+fig.dataset.lb].year !== y.dataset.yr); return; }
  const dl = e.target.closest("[data-cardpng]"); if (dl) { const p = U().bySlug[dl.dataset.slug]; p && downloadCard(p, dl.dataset.cardpng); return; }
  const cp = e.target.closest("[data-cardlink]"); if (cp) { const url = cardUrl(cp.dataset.cardlink);
    if (navigator.share && matchMedia("(pointer:coarse)").matches) navigator.share({ url, title: "My HBCU Achiever Card" }).catch(() => {});
    else (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(() => U().toast("Card link copied."), () => U().toast(url)); return; }
});

/* ---------- the card page: #/card/slug ---------- */
function vCard(parts) {
  const p = U().bySlug[parts[1]];
  if (!p) return [`<section class="phead"><div class="wrap"><h1 class="h1">Card not found.</h1></div></section>`];
  return [`
<section class="cardstage" style="${themeVars(p)}">
  <canvas id="cardCv"></canvas><div class="cardstage-glow"></div>
  <div class="wrap cardstage-in">
    <div class="cardstage-copy">
      <span class="kicker">Achiever Card · ${no(p)}</span>
      <h1 class="h1">${esc(p.name)}</h1>
      <p class="lede">${esc(p.headline)}</p>
      <div class="cardstage-acts">
        <button class="btn btn-gold" data-cardpng="card" data-slug="${esc(p.slug)}">Download card</button>
        <button class="btn btn-ghost" data-cardpng="story" data-slug="${esc(p.slug)}">Story size (9:16)</button>
        ${HA.I && HA.I.has(p) ? `<button class="btn btn-ghost" data-intro="${esc(p.slug)}">▶ Watch intro</button>` : ""}
        <button class="btn btn-ghost" data-cardlink="${esc(p.slug)}">${U().I.share} Share link</button>
      </div>
      <a class="cardstage-back" href="#/p/${esc(p.slug)}">See the full profile →</a>
      <p class="note cardstage-tip">Move across the card to catch the foil. Tap it to flip to the Legacy Line. The code on the card opens this page.</p>
    </div>
    <div class="cardstage-card">${cardHTML(p, { cls: "ac-xl" })}</div>
  </div>
</section>`, () => {
    bindCards(); const cv = $("#cardCv"); if (cv) U().cleanup().push(U().constellation(cv, { n: 60, link: 140 }));
    document.title = `${p.name} · Achiever Card · HBCU Achievers`;
    const c = $(".ac-xl"); let asked = false;
    const tilt = e => { if (e.gamma == null) return; c.classList.add("live"); c._set(Math.max(0, Math.min(1, .5 + e.gamma / 50)), Math.max(0, Math.min(1, .5 + (e.beta - 40) / 60))); };
    addEventListener("deviceorientation", tilt); U().cleanup().push(() => removeEventListener("deviceorientation", tilt));
    c.addEventListener("click", () => { if (!asked && window.DeviceOrientationEvent?.requestPermission) { asked = true; DeviceOrientationEvent.requestPermission().catch(() => {}); } });
  }];
}
HA.ext = HA.ext || {}; HA.ext.card = vCard;

/* ======================================================================
   MEMBER EDITOR: card, photo story, featured, skills and links.
   Inputs here carry no name attribute so the main profile form ignores them.
   ====================================================================== */
function resizeImage(file, max = 2000) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const s = Math.min(1, max / Math.max(img.width, img.height)); const w = Math.round(img.width * s), h = Math.round(img.height * s);
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h; cv.getContext("2d").drawImage(img, 0, 0, w, h); URL.revokeObjectURL(url);
      cv.toBlob(b => b ? res({ blob: b, w, h }) : rej(new Error("Couldn’t read that image")), "image/jpeg", .86); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("Couldn’t read that image")); };
    img.src = url;
  });
}
async function upload(sb, uid, file, kind) {
  if (file.size > 25e6) throw new Error("Please use photos under 25 MB");
  const { blob, w, h } = await resizeImage(file, kind === "media" ? 2000 : 1600);
  const path = `${uid}/${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.jpg`;
  const { error } = await sb.storage.from("photos").upload(path, blob, { contentType: "image/jpeg", upsert: false }); if (error) throw error;
  return { url: sb.storage.from("photos").getPublicUrl(path).data.publicUrl, w, h };
}

function editor({ sb, me, uid, root, dirty, legacyCount, media: m0, features: f0 }) {
  const st = {
    theme: me.card_theme || "crimson", photo: me.card_photo_url || "", pos: me.card_pos || "50% 22%",
    skills: (me.skills || []).join(", "), socials: Object.assign({ site: "", instagram: "", x: "", youtube: "", tiktok: "", facebook: "" }, me.socials || {}),
    media: (m0 || []).map(x => ({ url: x.url, caption: x.caption || "", year: x.year || "", w: x.w, h: x.h })),
    features: (f0 || []).map(x => ({ kind: x.kind || "article", title: x.title || "", outlet: x.outlet || "", url: x.url || "", image_url: x.image_url || "", date: x.date || "", blurb: x.blurb || "" }))
  };
  const person = () => ({
    slug: me.slug, name: me.full_name || "Your name", headline: me.headline, school: me.school, cls: me.class_year, greek: me.organization,
    honoree: me.is_honoree ? me.honoree_year : null, real: !!me.verified, memberNo: me.member_no, initials: (me.full_name || "?").split(" ").map(w => w[0]).join("").slice(0, 2),
    photo: me.photo_url, cardPhoto: st.photo, cardPos: st.pos, cardTheme: st.theme,
    legacy: Array.from({ length: legacyCount() }, () => ["", "x", ""]), honors: [], media: st.media
  });
  root.innerHTML = `
  <div id="edIntro"></div>
  <div class="panel ed-card"><h3 class="h3">Your Achiever Card</h3><p class="note">The card people see when you share your page. Pick a photo and a finish, then drag the photo on the card to frame it. Keep your whole face and the top of your head inside the card.</p>
    <div class="ed-card-grid"><div id="edCard"></div>
      <div><div class="ed-lbl">Finish</div><div class="ed-themes">${Object.entries(THEMES).map(([k, t]) => `<button type="button" data-theme="${k}" style="--a:${t.a};--b:${t.b};--foil:${t.foil}" title="${t.name}"><i></i><span>${t.name}</span></button>`).join("")}</div>
        <div class="ed-lbl">Card photo</div><div class="ed-picks" id="edPicks"></div>
        <label class="btn btn-ghost btn-sm" style="cursor:pointer;margin-top:10px">Upload a card photo<input type="file" accept="image/*" id="edCardUp" hidden></label>
        <p class="note">Tall photos work best. Your headshot is used if you don’t choose one.</p></div></div></div>
  <div class="panel"><div class="row-between"><h3 class="h3">Photo story</h3><label class="btn btn-ghost btn-sm" style="cursor:pointer">+ Add photos<input type="file" accept="image/*" multiple id="edMediaUp" hidden></label></div>
    <p class="note">Your history in pictures: campus days, big moments, the people you’ve worked with. Add a caption and year to each; photos with a year also appear on your Legacy Line.</p><div id="edMedia" class="ed-media"></div></div>
  <div class="panel"><div class="row-between"><h3 class="h3">Featured</h3><button type="button" class="btn btn-ghost btn-sm" id="edFeatAdd">+ Add article, video or press</button></div>
    <p class="note">Articles you wrote, press about you, interviews, videos, podcasts, books. Paste a YouTube link and it plays right on your page.</p><div id="edFeat" class="ed-feat"></div></div>
  <div class="panel"><h3 class="h3">Skills &amp; links</h3><div class="fgrid2">
    <label class="fl full">Skills people can endorse<input class="field" data-sk value="${esc(st.skills)}" placeholder="Campaign strategy, Public speaking, Fundraising"><small class="note">Separate with commas. Up to 8.</small></label>
    ${Object.keys(SOCIAL).filter(k => k !== "linkedin").map(k => `<label class="fl">${SOCIAL[k][0]}<input class="field" data-soc="${k}" value="${esc(st.socials[k])}" placeholder="${k === "site" ? "https://" : "@handle or link"}"></label>`).join("")}
  </div></div>`;

  const drawCard = () => {
    $("#edCard").innerHTML = cardHTML(person(), { cls: "ac-ed", w: 260 }); const c = $("#edCard .ac3d"); c.dataset.noflip = "1"; bindCards($("#edCard"));
    const img = $(".ac-photo", c); if (!img) return;
    let drag = null;
    c.addEventListener("pointerdown", e => { const [x, y] = st.pos.split(" ").map(parseFloat); drag = { sx: e.clientX, sy: e.clientY, x, y }; c.classList.add("dragging"); c.setPointerCapture(e.pointerId); });
    c.addEventListener("pointermove", e => { if (!drag) return; const r = c.getBoundingClientRect();
      const nx = Math.max(0, Math.min(100, drag.x - (e.clientX - drag.sx) / r.width * 160)), ny = Math.max(0, Math.min(100, drag.y - (e.clientY - drag.sy) / r.height * 160));
      st.pos = `${nx.toFixed(1)}% ${ny.toFixed(1)}%`; img.style.objectPosition = st.pos; });
    const end = () => { if (drag) { drag = null; c.classList.remove("dragging"); dirty(); } };
    c.addEventListener("pointerup", end); c.addEventListener("pointercancel", end);
  };
  const drawPicks = () => {
    const opts = [me.photo_url, ...st.media.map(m => m.url)].filter(Boolean).filter((u, i, a) => a.indexOf(u) === i);
    if (st.photo && !opts.includes(st.photo)) opts.unshift(st.photo);
    const cur = st.photo || me.photo_url;
    $("#edPicks").innerHTML = opts.length ? opts.map(u => `<button type="button" data-pick="${esc(u)}" class="${u === cur ? "on" : ""}"><img src="${esc(u)}" alt=""></button>`).join("") : `<p class="note">Upload a headshot or story photos to choose from.</p>`;
    $$("[data-theme]", root).forEach(b => b.classList.toggle("on", b.dataset.theme === st.theme));
  };
  const drawMedia = () => {
    $("#edMedia").innerHTML = st.media.length ? st.media.map((m, i) => `<div class="ed-m" data-i="${i}"><div class="ed-m-img"><img src="${esc(m.url)}" alt=""></div>
      <input class="field" data-mk="caption" value="${esc(m.caption)}" placeholder="Caption" maxlength="160"><input class="field" data-mk="year" value="${esc(m.year)}" placeholder="Year" maxlength="4" inputmode="numeric">
      <div class="ed-m-ctl"><button type="button" data-mup title="Move earlier">↑</button><button type="button" data-mcard title="Use on my card">★</button><button type="button" data-mdel title="Remove">×</button></div></div>`).join("")
      : `<div class="ed-empty">No photos yet. Add a few from campus, your career and the moments you’re proud of.</div>`;
  };
  const drawFeat = () => {
    $("#edFeat").innerHTML = st.features.map((f, i) => `<div class="ed-f" data-i="${i}">
      <div class="ed-f-img">${f.image_url || ytId(f.url) ? `<img src="${esc(f.image_url || `https://img.youtube.com/vi/${ytId(f.url)}/hqdefault.jpg`)}" alt="">` : `<span>No image</span>`}<label>Image<input type="file" accept="image/*" data-fimg hidden></label></div>
      <div class="ed-f-fields"><div class="ed-f-row"><select class="field" data-fk="kind">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}"${k === f.kind ? " selected" : ""}>${v[0]}</option>`).join("")}</select><input class="field" data-fk="title" value="${esc(f.title)}" placeholder="Title"></div>
      <div class="ed-f-row"><input class="field" data-fk="outlet" value="${esc(f.outlet)}" placeholder="Outlet or source"><input class="field" data-fk="date" value="${esc(f.date)}" placeholder="Date (e.g. May 2024)" style="max-width:190px"></div>
      <input class="field" data-fk="url" value="${esc(f.url)}" placeholder="Link (article, YouTube, podcast…)">
      <textarea class="field" data-fk="blurb" rows="2" maxlength="240" placeholder="One line on why it matters">${esc(f.blurb)}</textarea></div>
      <div class="ed-m-ctl"><button type="button" data-fup title="Move up">↑</button><button type="button" data-fdel title="Remove">×</button></div></div>`).join("") || `<div class="ed-empty">Nothing featured yet.</div>`;
  };
  const all = () => { drawCard(); drawPicks(); };
  const intro = HA.I ? HA.I.editorPanel({ sb, uid, me, root: $("#edIntro"), dirty }) : null;
  drawMedia(); drawFeat(); all();

  root.addEventListener("click", e => {
    const th = e.target.closest("[data-theme]"); if (th) { st.theme = th.dataset.theme; all(); dirty(); return; }
    const pk = e.target.closest("[data-pick]"); if (pk) { st.photo = pk.dataset.pick === me.photo_url ? "" : pk.dataset.pick; st.pos = "50% 22%"; all(); dirty(); return; }
    const mr = e.target.closest(".ed-m"); if (mr) { const i = +mr.dataset.i;
      if (e.target.closest("[data-mdel]")) { if (st.media[i].url === st.photo) st.photo = ""; st.media.splice(i, 1); drawMedia(); all(); dirty(); }
      if (e.target.closest("[data-mup]") && i > 0) { [st.media[i - 1], st.media[i]] = [st.media[i], st.media[i - 1]]; drawMedia(); all(); dirty(); }
      if (e.target.closest("[data-mcard]")) { st.photo = st.media[i].url; st.pos = "50% 22%"; all(); dirty(); U().toast("Now on your card. Drag to frame it."); } return; }
    const fr = e.target.closest(".ed-f"); if (fr) { const i = +fr.dataset.i;
      if (e.target.closest("[data-fdel]")) { st.features.splice(i, 1); drawFeat(); dirty(); }
      if (e.target.closest("[data-fup]") && i > 0) { [st.features[i - 1], st.features[i]] = [st.features[i], st.features[i - 1]]; drawFeat(); dirty(); } }
  });
  root.addEventListener("input", e => {
    const t = e.target;
    if (t.dataset.mk) { st.media[+t.closest(".ed-m").dataset.i][t.dataset.mk] = t.value; dirty(); }
    if (t.dataset.fk) { st.features[+t.closest(".ed-f").dataset.i][t.dataset.fk] = t.value; dirty(); if (t.dataset.fk === "url" && ytId(t.value)) { const r = t.closest(".ed-f"); if (!$("img", r)) drawFeat(); } }
    if ("sk" in t.dataset) { st.skills = t.value; dirty(); }
    if (t.dataset.soc) { st.socials[t.dataset.soc] = t.value.trim(); dirty(); }
  });
  $("#edFeatAdd").onclick = () => { st.features.unshift({ kind: "article", title: "", outlet: "", url: "", image_url: "", date: "", blurb: "" }); drawFeat(); $("#edFeat [data-fk=title]").focus(); };
  $("#edMediaUp").onchange = async e => {
    const files = [...e.target.files]; e.target.value = ""; if (!files.length) return;
    let ok = 0; U().toast(`Uploading ${files.length} photo${files.length > 1 ? "s" : ""}…`);
    for (const f of files) { try { const r = await upload(sb, uid, f, "media"); st.media.push({ url: r.url, caption: "", year: "", w: r.w, h: r.h }); ok++; drawMedia(); drawPicks(); } catch (er) { U().toast(er.message || "Upload failed"); } }
    if (ok) { dirty(); U().toast(`${ok} photo${ok > 1 ? "s" : ""} added. Add captions and years.`); }
  };
  $("#edCardUp").onchange = async e => {
    const f = e.target.files[0]; e.target.value = ""; if (!f) return;
    try { U().toast("Uploading…"); const r = await upload(sb, uid, f, "card"); st.photo = r.url; st.pos = "50% 22%"; all(); dirty(); U().toast("Card photo set. Drag to frame it."); } catch (er) { U().toast(er.message || "Upload failed"); }
  };
  root.addEventListener("change", async e => {
    if (!e.target.matches("[data-fimg]")) return; const f = e.target.files[0]; if (!f) return; const i = +e.target.closest(".ed-f").dataset.i;
    try { U().toast("Uploading…"); const r = await upload(sb, uid, f, "feature"); st.features[i].image_url = r.url; drawFeat(); dirty(); } catch (er) { U().toast(er.message || "Upload failed"); }
  });

  return {
    refresh: m => { if (m) me = Object.assign({}, me, m); drawCard(); },
    fields: () => ({
      card_theme: st.theme, card_photo_url: st.photo, card_pos: st.pos,
      skills: st.skills.split(",").map(s => s.trim()).filter(Boolean).slice(0, 8),
      socials: Object.fromEntries(Object.entries(st.socials).filter(([, v]) => v)),
      ...(intro ? intro.fields() : {})
    }),
    async save(pid) {
      const m = st.media.filter(x => x.url).map((x, i) => ({ profile_id: pid, url: x.url, caption: x.caption, year: x.year, w: x.w || null, h: x.h || null, position: i }));
      const f = st.features.filter(x => x.title.trim()).map((x, i) => ({ profile_id: pid, ...x, position: i }));
      let r = await sb.from("profile_media").delete().eq("profile_id", pid); if (r.error) throw r.error;
      if (m.length) { r = await sb.from("profile_media").insert(m); if (r.error) throw r.error; }
      r = await sb.from("profile_features").delete().eq("profile_id", pid); if (r.error) throw r.error;
      if (f.length) { r = await sb.from("profile_features").insert(f); if (r.error) throw r.error; }
    },
    counts: () => ({ media: st.media.length, features: st.features.filter(x => x.title).length })
  };
}

HA.A = { pageUrl, cardUrl, photosFor, renderPNG, cardHTML, bindCards, galleryHTML, photosPane, featHTML, linksHTML, lightbox, downloadCard, editor, THEMES, ytId };
})();
