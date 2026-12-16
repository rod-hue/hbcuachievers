/* HBCU Achievers · 60-second intro video
   Members record right in the browser (with cue cards and live captions), upload a clip
   (trimmed to 60 seconds and compressed in the browser when needed) or paste a YouTube link.
   Visitors see a gold ring on the avatar, a "Meet ..." panel and a full-screen player with captions.
   Posters are shown whole (contain over a blurred copy) so faces are never cropped. */
(() => {
const U = () => HA.ui;
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MAX = 60, MAX_BYTES = 48e6;
const ytId = u => (String(u || "").match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/) || [])[1];
const ytStart = u => { const m = String(u || "").match(/[?&#](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(\d+)s?/); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
const fmt = s => { s = Math.round(+s || 0); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const first = p => (p.name || "").replace(/^(Dr\.|Congresswoman|Congressman|Rev\.|Hon\.)\s+/, "").split(" ")[0];
const PLAY = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>`;
const CUES = [["0:00", "Who you are", "Your name and what you do today."], ["0:15", "Your HBCU", "Your school, your class, what it gave you."],
  ["0:30", "What you’re building", "The work you’re proudest of right now."], ["0:45", "How to connect", "Who should reach out to you, and why."]];

const pickMime = () => {
  if (!window.MediaRecorder) return "";
  return ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]
    .find(t => MediaRecorder.isTypeSupported(t)) || "";
};
const baseType = t => (t || "video/mp4").split(";")[0];
const extOf = t => ({ "video/webm": "webm", "video/quicktime": "mov" }[baseType(t)] || "mp4");

/* ---------- captions: SpeechRecognition while recording -> WebVTT ---------- */
function captioner(t0) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return null;
  const rec = new SR(), cues = []; let segStart = null, on = true;
  rec.continuous = true; rec.interimResults = true; rec.lang = "en-US";
  rec.onresult = e => {
    for (let i = e.resultIndex; i < e.results.length; i++) {
      const now = (performance.now() - t0()) / 1000;
      if (segStart === null) segStart = Math.max(0, now - .6);
      if (e.results[i].isFinal) { const text = e.results[i][0].transcript.trim(); if (text) cues.push([segStart, Math.max(now, segStart + 1), text]); segStart = null; }
    }
  };
  rec.onend = () => { if (on) try { rec.start(); } catch (e) {} };
  rec.onerror = () => {};
  try { rec.start(); } catch (e) { return null; }
  return { stop() { on = false; try { rec.stop(); } catch (e) {} }, cues };
}
const vttTime = s => { s = Math.max(0, s); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${(s % 60).toFixed(3).padStart(6, "0")}`; };
function toVTT(cues, len) {
  // split long phrases into short readable lines
  const out = [];
  for (const [a, b, text] of cues) {
    const words = text.split(/\s+/), n = Math.ceil(words.length / 8), size = Math.ceil(words.length / n), chunks = []; for (let i = 0; i < words.length; i += size) chunks.push(words.slice(i, i + size).join(" "));
    const d = (b - a) / chunks.length; chunks.forEach((c, i) => out.push([a + d * i, Math.min(len || 999, a + d * (i + 1)), c]));
  }
  return out.length ? "WEBVTT\n\n" + out.map(([a, b, t]) => `${vttTime(a)} --> ${vttTime(b)}\n${t}`).join("\n\n") + "\n" : "";
}
const vttText = vtt => String(vtt || "").split(/\n\n/).slice(1).map(b => b.split("\n").slice(1).join(" ")).join(" ").trim();

/* ---------- media helpers ---------- */
function loadVideo(src) {
  return new Promise((res, rej) => {
    const v = document.createElement("video"); v.preload = "auto"; v.muted = true; v.playsInline = true; v.crossOrigin = "anonymous";
    v.onloadedmetadata = () => {
      if (v.duration === Infinity) { v.currentTime = 1e7; v.ontimeupdate = () => { v.ontimeupdate = null; v.currentTime = 0; res(v); }; } else res(v);
    };
    v.onerror = () => rej(new Error("Couldn’t read that video. Try an MP4 or MOV file."));
    v.src = src;
  });
}
async function posterFrom(blob) {
  const url = URL.createObjectURL(blob), v = await loadVideo(url);
  await new Promise(r => { v.onseeked = r; v.currentTime = Math.min(1.2, (v.duration || 3) / 3); });
  const s = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight)), cv = document.createElement("canvas");
  cv.width = Math.round(v.videoWidth * s); cv.height = Math.round(v.videoHeight * s); cv.getContext("2d").drawImage(v, 0, 0, cv.width, cv.height);
  URL.revokeObjectURL(url);
  return new Promise(r => cv.toBlob(r, "image/jpeg", .85));
}
/* re-encode [start, start+len) of a file, max 1280px, ~2.5 Mbps; runs in real time */
async function reencode(file, start, len, onProgress) {
  const mime = pickMime(); if (!mime) throw new Error("This browser can’t trim video. Try Chrome, or upload a clip under 60 seconds.");
  const url = URL.createObjectURL(file), v = await loadVideo(url); v.muted = false; v.volume = 1;
  const s = Math.min(1, 1280 / Math.max(v.videoWidth, v.videoHeight)), cv = document.createElement("canvas");
  cv.width = Math.round(v.videoWidth * s / 2) * 2; cv.height = Math.round(v.videoHeight * s / 2) * 2;
  const g = cv.getContext("2d"), stream = cv.captureStream(30);
  const ac = new (window.AudioContext || window.webkitAudioContext)(), src = ac.createMediaElementSource(v), dest = ac.createMediaStreamDestination();
  src.connect(dest); dest.stream.getAudioTracks().forEach(t => stream.addTrack(t));
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2.5e6, audioBitsPerSecond: 128e3 }), parts = [];
  rec.ondataavailable = e => e.data.size && parts.push(e.data);
  await new Promise(r => { v.onseeked = r; v.currentTime = start; });
  const done = new Promise(r => rec.onstop = r);
  // frames are drawn per decoded video frame; a timer ends the clip on time even if the tab is in the background
  let alive = true;
  const end = () => { if (!alive) return; alive = false; v.pause(); rec.state !== "inactive" && rec.stop(); };
  const draw = () => { if (!alive) return; g.drawImage(v, 0, 0, cv.width, cv.height); v.requestVideoFrameCallback ? v.requestVideoFrameCallback(draw) : requestAnimationFrame(draw); };
  const tick = setInterval(() => { onProgress && onProgress(Math.min(1, (v.currentTime - start) / len)); if (v.currentTime >= start + len || v.ended) end(); }, 200);
  v.onended = end;
  rec.start(1000); await v.play(); draw();
  await done; clearInterval(tick); ac.close(); URL.revokeObjectURL(url);
  return new Blob(parts, { type: baseType(mime) });
}

/* ---------- full-screen player ---------- */
function open(p) {
  const it = p && p.intro; if (!it) return;
  const yt = it.kind === "youtube" && ytId(it.url);
  const vttUrl = it.vtt ? URL.createObjectURL(new Blob([it.vtt], { type: "text/vtt" })) : "";
  const d = document.createElement("div"); d.className = "ivx"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", `${p.name}’s intro`);
  d.innerHTML = `<div class="ivx-in">
    <div class="ivx-top"><div><span class="kicker">60-second intro</span><b>${esc(p.name)}</b></div>
      <div class="ivx-ctl">${it.vtt ? `<button type="button" class="ivx-cc on" aria-pressed="true" title="Captions">CC</button>` : ""}<button type="button" class="ivx-x" aria-label="Close">×</button></div></div>
    <div class="ivx-stage">${yt
      ? `<iframe src="https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0&playsinline=1&cc_load_policy=1&start=${ytStart(it.url)}&end=${ytStart(it.url) + MAX}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen title="${esc(p.name)} intro"></iframe>`
      : `<video src="${esc(it.url)}" ${it.poster ? `poster="${esc(it.poster)}"` : ""} controls autoplay playsinline crossorigin="anonymous">${vttUrl ? `<track kind="captions" srclang="en" label="English" src="${vttUrl}" default>` : ""}</video>`}</div>
    <div class="ivx-foot"><a href="#/p/${esc(p.slug)}" class="btn btn-ghost btn-sm" data-ivx-close>See ${esc(first(p))}’s full profile</a></div></div>`;
  document.body.appendChild(d); document.body.style.overflow = "hidden";
  const close = () => { const v = $("video", d); v && v.pause(); d.remove(); document.body.style.overflow = ""; vttUrl && URL.revokeObjectURL(vttUrl); removeEventListener("keydown", key); };
  const key = e => { if (e.key === "Escape") close(); };
  addEventListener("keydown", key);
  d.addEventListener("click", e => {
    if (e.target === d || e.target.closest(".ivx-x") || e.target.closest("[data-ivx-close]")) return close();
    const cc = e.target.closest(".ivx-cc"); if (cc) { const t = $("video", d).textTracks[0]; const on = cc.classList.toggle("on"); cc.setAttribute("aria-pressed", on); if (t) t.mode = on ? "showing" : "hidden"; }
  });
  const v = $("video", d); if (v) { v.addEventListener("loadedmetadata", () => { if (v.textTracks[0]) v.textTracks[0].mode = "showing"; }); v.play().catch(() => {}); }
  $(".ivx-x", d).focus();
}

/* ---------- public markup ---------- */
const has = p => !!(p && p.intro && p.intro.url);
const poster = p => p.intro.poster || (ytId(p.intro.url) ? `https://img.youtube.com/vi/${ytId(p.intro.url)}/hqdefault.jpg` : p.cardPhoto || p.photo || "");
const dur = p => p.intro.secs ? fmt(p.intro.secs) : "1:00";
const avatar = (html, p) => has(p) ? `<button type="button" class="iv-av" data-intro="${esc(p.slug)}" aria-label="Watch ${esc(p.name)}’s 60-second intro">${html}<span class="iv-ring" aria-hidden="true"></span><span class="iv-tag">${PLAY}${dur(p)}</span></button>` : html;
const button = p => has(p) ? `<button type="button" class="iv-btn" data-intro="${esc(p.slug)}">${PLAY}<span>Watch ${esc(first(p))}’s intro</span><em>${dur(p)}</em></button>` : "";
function meet(p) {
  if (!has(p)) return "";
  const ps = poster(p), words = vttText(p.intro.vtt);
  return `<div class="panel iv-meet">
    <button type="button" class="iv-meet-v" data-intro="${esc(p.slug)}" aria-label="Play ${esc(p.name)}’s intro">
      ${ps ? `<img class="iv-bg" src="${esc(ps)}" alt=""><img class="iv-fg" src="${esc(ps)}" alt="">` : ""}<span class="iv-big">${PLAY}</span><span class="iv-len">${dur(p)}</span></button>
    <div class="iv-meet-t"><span class="kicker">60-second intro</span><h3 class="h3">Meet ${esc(first(p))}</h3>
      <p>${words ? `“${esc(words.length > 230 ? words.slice(0, 230).replace(/\s\S*$/, "") + "…" : words)}”` : `Hear it from ${esc(first(p))}: who they are, their HBCU, what they’re building and how to connect.`}</p>
      <button type="button" class="btn btn-gold btn-sm" data-intro="${esc(p.slug)}">${PLAY} Watch the intro</button>${p.intro.vtt ? `<span class="iv-cc-note">Captions on</span>` : ""}</div></div>`;
}
const dot = p => has(p) ? `<span class="iv-dot" title="Has a 60-second intro">${PLAY}</span>` : "";

document.addEventListener("click", e => {
  const b = e.target.closest("[data-intro]"); if (!b || b.closest(".ivx") || b.closest(".iv-ed")) return;
  const p = U() && U().bySlug[b.dataset.intro]; if (!p) return;
  e.preventDefault(); e.stopPropagation(); open(p);
}, true);

/* ---------- member editor panel ---------- */
function editorPanel({ sb, uid, me, root, dirty }) {
  const st = { url: me.intro_url || "", poster: me.intro_poster || "", secs: me.intro_secs || null, kind: me.intro_kind || "", vtt: me.intro_vtt || "" };
  let busy = false;
  const say = (msg, pct) => { const s = $("#ivStatus", root); if (!s) return; s.hidden = !msg; s.innerHTML = msg ? `<span>${msg}</span>${pct != null ? `<i style="--p:${Math.round(pct * 100)}%"></i>` : ""}` : ""; };

  const draw = () => {
    const p = { slug: me.slug, name: me.full_name || "You", intro: st.url ? st : null, photo: me.photo_url };
    root.innerHTML = `<div class="panel iv-ed"><div class="row-between"><h3 class="h3">Your 60-second intro</h3>${st.url ? `<span class="tag">${st.kind === "youtube" ? "YouTube" : "Video"} · ${st.secs ? fmt(st.secs) : "up to 1:00"}</span>` : ""}</div>
      <p class="note">The first thing people see on your page: a gold ring on your photo they can tap to hear from you. One minute: who you are, your HBCU, what you’re building and how to connect.</p>
      ${st.url ? `<div class="iv-ed-cur">${meet(p).replace('class="panel iv-meet"', 'class="iv-meet iv-meet-ed"')}</div>` : ""}
      <div class="iv-ways">
        <button type="button" class="iv-way" data-iv="rec"><b>${st.url ? "Record a new one" : "Record now"}</b><span>Use your camera. Cue cards keep you on track and captions are added as you talk.</span></button>
        <label class="iv-way"><b>Upload a video</b><span>Any phone video. Longer than a minute? Pick the 60 seconds to keep.</span><input type="file" accept="video/*" id="ivFile" hidden></label>
        <button type="button" class="iv-way" data-iv="yt"><b>Use a YouTube link</b><span>Already posted it? Paste the link. Add &amp;t=30 to start at 0:30.</span></button>
      </div>
      <div class="iv-yt" id="ivYt" hidden><input class="field" id="ivYtUrl" placeholder="https://youtube.com/watch?v=…" value="${st.kind === "youtube" ? esc(st.url) : ""}"><button type="button" class="btn btn-gold btn-sm" data-iv="ytsave">Use this link</button></div>
      <div class="iv-trim" id="ivTrim" hidden></div>
      <div class="iv-status" id="ivStatus" hidden></div>
      ${st.url ? `<button type="button" class="iv-rm" data-iv="rm">Remove my intro</button>` : ""}
      <p class="note">Saved with the rest of your profile. ${me.status === "published" ? "A new intro goes to a quick review before it appears on your public page." : ""}</p></div>`;
  };

  const put = async (bucket, path, blob, type) => {
    const { error } = await sb.storage.from(bucket).upload(path, blob, { contentType: type, upsert: false }); if (error) throw error;
    return sb.storage.from(bucket).getPublicUrl(path).data.publicUrl;
  };
  async function useBlob(blob, secs, vtt) {
    if (blob.size > 50e6) throw new Error("That video is still over 50 MB. Try a shorter clip.");
    busy = true; say("Uploading your intro…", .15);
    const stamp = Date.now(), type = baseType(blob.type);
    const url = await put("intros", `${uid}/intro-${stamp}.${extOf(type)}`, blob, type);
    say("Making the cover image…", .8);
    let poster = ""; try { const pb = await posterFrom(blob); if (pb) poster = await put("photos", `${uid}/intro-poster-${stamp}.jpg`, pb, "image/jpeg"); } catch (e) {}
    Object.assign(st, { url, poster, secs: Math.round(secs), kind: "file", vtt: vtt || "" });
    busy = false; say(""); draw(); dirty(); U().toast("Intro added. Save your profile to publish it.");
  }

  /* recorder studio */
  async function studio() {
    const mime = pickMime();
    if (!navigator.mediaDevices || !mime) return U().toast("This browser can’t record video. Upload a clip instead.");
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" }, audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { return U().toast("Camera or microphone is blocked. Allow access in your browser and try again."); }
    const d = document.createElement("div"); d.className = "ivx ivs";
    d.innerHTML = `<div class="ivx-in"><div class="ivx-top"><div><span class="kicker">Record your intro</span><b>60 seconds. Look at the camera, smile, go.</b></div><div class="ivx-ctl"><button type="button" class="ivx-x" aria-label="Close">×</button></div></div>
      <div class="ivs-stage"><video class="ivs-live" autoplay muted playsinline></video><video class="ivs-play" playsinline controls hidden></video>
        <div class="ivs-cue"><em>${CUES[0][0]}</em><b>${CUES[0][1]}</b><span>${CUES[0][2]}</span></div>
        <div class="ivs-count" hidden></div><div class="ivs-time"><i></i><span>0:00 / 1:00</span></div><div class="ivs-cap" hidden></div></div>
      <div class="ivs-cues">${CUES.map((c, i) => `<span class="${i ? "" : "on"}"><em>${c[0]}</em>${c[1]}</span>`).join("")}</div>
      <div class="ivs-btns"><button type="button" class="btn btn-gold" data-s="go">● Start recording</button><button type="button" class="btn btn-ghost" data-s="stop" hidden>■ Stop</button>
        <button type="button" class="btn btn-ghost" data-s="again" hidden>Record again</button><button type="button" class="btn btn-gold" data-s="use" hidden>Use this intro</button></div></div>`;
    document.body.appendChild(d); document.body.style.overflow = "hidden";
    const live = $(".ivs-live", d), play = $(".ivs-play", d), btn = n => $(`[data-s=${n}]`, d), show = (...on) => ["go", "stop", "again", "use"].forEach(n => btn(n).hidden = !on.includes(n));
    live.srcObject = stream;
    let rec, parts, t0 = 0, timer, cap, result = null, stopped = false;
    const setCue = i => { const c = CUES[i]; $(".ivs-cue", d).innerHTML = `<em>${c[0]}</em><b>${c[1]}</b><span>${c[2]}</span>`; [...$(".ivs-cues", d).children].forEach((s, j) => s.classList.toggle("on", j === i)); };
    const finish = () => { if (stopped) return; stopped = true; clearInterval(timer); cap && cap.stop(); rec && rec.state !== "inactive" && rec.stop(); };
    const close = () => { finish(); stream.getTracks().forEach(t => t.stop()); d.remove(); document.body.style.overflow = ""; };
    d.addEventListener("click", async e => {
      if (e.target.closest(".ivx-x")) return close();
      const s = e.target.closest("[data-s]"); if (!s) return;
      if (s.dataset.s === "go" || s.dataset.s === "again") {
        result = null; stopped = false; play.hidden = true; play.removeAttribute("src"); live.hidden = false; setCue(0); show();
        const cnt = $(".ivs-count", d); cnt.hidden = false;
        for (const n of [3, 2, 1]) { cnt.textContent = n; await new Promise(r => setTimeout(r, 800)); } cnt.hidden = true;
        parts = []; rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 2.5e6, audioBitsPerSecond: 128e3 });
        rec.ondataavailable = e => e.data.size && parts.push(e.data);
        rec.onstop = () => {
          const secs = Math.min(MAX, (performance.now() - t0) / 1000), blob = new Blob(parts, { type: baseType(mime) });
          const vtt = cap ? toVTT(cap.cues, secs) : ""; result = { blob, secs, vtt };
          live.hidden = true; play.hidden = false; play.src = URL.createObjectURL(blob); $(".ivs-cap", d).hidden = true; show("again", "use");
        };
        t0 = performance.now(); rec.start(1000); cap = captioner(() => t0); show("stop");
        timer = setInterval(() => {
          const t = (performance.now() - t0) / 1000; $(".ivs-time span", d).textContent = `${fmt(t)} / 1:00`; $(".ivs-time i", d).style.setProperty("--p", `${Math.min(100, t / MAX * 100)}%`);
          setCue(Math.min(3, Math.floor(t / 15)));
          if (cap && cap.cues.length) { const c = $(".ivs-cap", d); c.hidden = false; c.textContent = cap.cues[cap.cues.length - 1][2]; }
          if (t >= MAX) finish();
        }, 250);
      }
      if (s.dataset.s === "stop") finish();
      if (s.dataset.s === "use" && result) { const r = result; close(); try { await useBlob(r.blob, r.secs, r.vtt); } catch (er) { busy = false; say(""); U().toast(er.message || "Upload failed"); } }
    });
  }

  /* upload + trim */
  async function fromFile(file) {
    let url, v;
    try { url = URL.createObjectURL(file); v = await loadVideo(url); } catch (e) { return U().toast(e.message); }
    const len = v.duration || 0; URL.revokeObjectURL(url);
    if (len && len <= MAX + .5 && file.size <= MAX_BYTES) {
      try { await useBlob(file.type ? file : new Blob([file], { type: "video/mp4" }), len, ""); } catch (er) { busy = false; say(""); U().toast(er.message || "Upload failed"); }
      return;
    }
    const keep = Math.min(MAX, len), tr = $("#ivTrim", root), purl = URL.createObjectURL(file);
    tr.hidden = false;
    tr.innerHTML = `<div class="iv-trim-v"><video src="${purl}" playsinline muted controls></video></div>
      <div><b>${len > MAX ? `Your video is ${fmt(len)}. Pick the minute to keep.` : "That file is large, so it will be compressed first."}</b>
      ${len > MAX ? `<label class="fl">Start at <span id="ivFrom">0:00</span> → ends <span id="ivTo">${fmt(keep)}</span><input type="range" id="ivStart" min="0" max="${Math.floor(len - keep)}" value="0" step="1"></label>` : ""}
      <p class="note">This plays through once in real time while it compresses, so keep this tab open.</p>
      <div class="row"><button type="button" class="btn btn-gold btn-sm" id="ivGo">Trim and upload</button><button type="button" class="btn btn-ghost btn-sm" id="ivCancel">Cancel</button></div></div>`;
    const pv = $("video", tr), rg = $("#ivStart", tr);
    rg && (rg.oninput = () => { const a = +rg.value; $("#ivFrom", tr).textContent = fmt(a); $("#ivTo", tr).textContent = fmt(a + keep); pv.currentTime = a; });
    $("#ivCancel", tr).onclick = () => { tr.hidden = true; tr.innerHTML = ""; URL.revokeObjectURL(purl); };
    $("#ivGo", tr).onclick = async () => {
      const a = rg ? +rg.value : 0; tr.hidden = true;
      try { busy = true; say("Trimming and compressing…", 0); const blob = await reencode(file, a, keep, p => say(`Trimming and compressing… ${Math.round(p * 100)}%`, p * .9));
        URL.revokeObjectURL(purl); await useBlob(blob, keep, ""); }
      catch (er) { busy = false; say(""); U().toast(er.message || "Couldn’t process that video"); }
    };
  }

  draw();
  root.addEventListener("click", e => {
    if (e.target.closest("[data-intro]") && st.url) { e.preventDefault(); return open({ slug: me.slug, name: me.full_name || "You", intro: st }); }
    const b = e.target.closest("[data-iv]"); if (!b || busy) return;
    const k = b.dataset.iv;
    if (k === "rec") studio();
    if (k === "yt") { const y = $("#ivYt", root); y.hidden = !y.hidden; y.hidden || $("#ivYtUrl", root).focus(); }
    if (k === "ytsave") { const u = $("#ivYtUrl", root).value.trim(); if (!ytId(u)) return U().toast("That doesn’t look like a YouTube link.");
      Object.assign(st, { url: u, poster: `https://img.youtube.com/vi/${ytId(u)}/hqdefault.jpg`, secs: null, kind: "youtube", vtt: "" }); draw(); dirty(); U().toast("Intro link added. Save your profile to publish it."); }
    if (k === "rm") { Object.assign(st, { url: "", poster: "", secs: null, kind: "", vtt: "" }); draw(); dirty(); }
  });
  root.addEventListener("change", e => { if (e.target.id === "ivFile" && e.target.files[0] && !busy) { const f = e.target.files[0]; e.target.value = ""; fromFile(f); } });

  return {
    fields: () => ({ intro_url: st.url || null, intro_poster: st.poster || null, intro_secs: st.secs || null, intro_kind: st.kind || null, intro_vtt: st.vtt || null }),
    busy: () => busy
  };
}

HA.I = { open, avatar, button, meet, dot, has, editorPanel, toVTT, fmt };
})();
