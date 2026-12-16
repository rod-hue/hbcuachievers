#!/usr/bin/env python3
"""Per-profile link previews for HBCU Achievers.

The site is a static single-page app (hash routes), so link scrapers (iMessage, Facebook,
LinkedIn, X, Slack, WhatsApp) only ever see the generic home page. This script writes, for every
published profile:
  og/<slug>.jpg          1200x630 preview image (their card photo, name, headline, school, stats)
  p/<slug>/index.html    share page with that person's Open Graph tags, which forwards people to #/p/<slug>
  card/<slug>/index.html same, forwarding to the card page #/card/<slug>
Run locally (python3 tools/og/build.py) or by the hourly GitHub Action. Only changed files are rewritten.
"""
import hashlib, html, io, json, os, re, sys, urllib.request
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
FONTS = os.path.join(os.path.dirname(__file__), "fonts")
SITE = "https://hbcuachievers.com"
W, H = 1200, 630

THEMES = {  # mirrors THEMES in assets/js/achiever.js
    "crimson": ("#7a1530", "#12070a", "#ecd39c"), "gold": ("#8b6a2b", "#120d06", "#fff0c8"),
    "onyx": ("#34343a", "#050506", "#e4e4ec"), "royal": ("#1f3474", "#060a18", "#ecd39c"),
    "emerald": ("#115440", "#03110c", "#ecd39c"), "orchid": ("#5b1f6e", "#0d0612", "#f3d6ff"),
}
INK, MUTE, GOLD, GOLD2 = (246, 240, 232), (196, 186, 176), (233, 207, 149), (201, 163, 90)


def rgb(h): h = h.lstrip("#"); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


def font(name, size, **axes):
    f = ImageFont.truetype(os.path.join(FONTS, name), size)
    if name.startswith("Fraunces"): axes.setdefault("wonk", 0)
    if axes:
        names = [a["name"].decode() if isinstance(a["name"], bytes) else a["name"] for a in f.get_variation_axes()]
        vals = []
        for a, n in zip(f.get_variation_axes(), names):
            vals.append(axes.get({"Weight": "wght", "Optical Size": "opsz", "Softness": "soft", "Wonky": "wonk"}.get(n, n), a["default"]))
        f.set_variation_by_axes(vals)
    return f


def config():
    js = open(os.path.join(ROOT, "assets/js/config.js")).read()
    return re.search(r'url:\s*"([^"]+)"', js).group(1), re.search(r'anon:\s*"([^"]+)"', js).group(1)


def static_photos():
    """slug -> photo from the built-in data.js, for DB rows that have no photo_url yet."""
    js = open(os.path.join(ROOT, "assets/js/data.js")).read()
    out, parts = {}, re.split(r'(?=\bslug:\s*")', js)
    for part in parts:
        m = re.match(r'slug:\s*"([^"]+)"', part)
        ph = re.search(r'\bphoto:\s*"([^"]+)"', part)
        if m and ph: out[m.group(1)] = ph.group(1)
    return out


def faces():
    js = open(os.path.join(ROOT, "assets/js/faces.js")).read()
    return {k: json.loads(v) for k, v in re.findall(r'"([^"]+\.(?:jpe?g|png|webp))":\s*(\[[^\]]+\])', js)}


def fetch_profiles():
    url, key = config()
    q = ("select=id,slug,full_name,headline,school,class_year,city,state,photo_url,card_photo_url,card_pos,card_theme,"
         "member_no,is_honoree,honoree_year,verified,updated_at,legacy_entries(count),honors(count),profile_media(count)"
         "&status=eq.published&order=member_no.asc")
    req = urllib.request.Request(f"{url}/rest/v1/profiles?{q}", headers={"apikey": key, "Authorization": f"Bearer {key}"})
    return json.load(urllib.request.urlopen(req, timeout=30))


def load_image(src):
    if not src: return None
    try:
        local = None
        if src.startswith(SITE + "/"): local = os.path.join(ROOT, src[len(SITE) + 1:].split("?")[0])
        elif not src.startswith("http"): local = os.path.join(ROOT, src.lstrip("./").split("?")[0])
        if local and os.path.exists(local): data = open(local, "rb").read()
        else: data = urllib.request.urlopen(urllib.request.Request(src, headers={"User-Agent": "hbcuachievers-og/1"}), timeout=30).read()
        return ImageOps.exif_transpose(Image.open(io.BytesIO(data))).convert("RGB")
    except Exception as e:
        print("  photo failed:", src, e, file=sys.stderr); return None


def cover(img, w, h, pos=None, face=None):
    """object-fit: cover. Uses the member's chosen card position, else keeps the whole head (face box) in frame."""
    if face and face[1] - face[4] * .45 < .06:  # head touches the top of the source photo: extend the backdrop up
        pad = int(min(.25, .06 - (face[1] - face[4] * .45)) * img.height)
        k = max(4, img.width // 12)  # backdrop colour from the top corners only (never the head)
        cl = img.crop((0, 0, k, k)).resize((1, 1), Image.BOX).getpixel((0, 0))
        cr = img.crop((img.width - k, 0, img.width, k)).resize((1, 1), Image.BOX).getpixel((0, 0))
        strip = Image.new("RGB", (2, 1)); strip.putpixel((0, 0), cl); strip.putpixel((1, 0), cr)
        strip = strip.resize((img.width, pad), Image.BILINEAR)
        ext = Image.new("RGB", (img.width, img.height + pad)); ext.paste(strip, (0, 0)); ext.paste(img, (0, pad))
        seam = ext.crop((0, pad - 12, img.width, pad + 12)).filter(ImageFilter.GaussianBlur(6)); ext.paste(seam, (0, pad - 12))
        f = face[4] * img.height / ext.height
        face = [face[0], (face[1] * img.height + pad) / ext.height, face[2], (face[3] * img.height + pad) / ext.height, f]
        img = ext
    s = max(w / img.width, h / img.height)
    iw, ih = round(img.width * s), round(img.height * s)
    im = img.resize((iw, ih), Image.LANCZOS)
    fx, fy = iw - w, ih - h
    if face:
        x0, y0, x1, y1, fh = face
        top = max(0, y0 - fh * .45) * ih; bot = min(1, y1 + fh * .15) * ih
        cx = (x0 + x1) / 2 * iw
        ox = min(max(cx - w / 2, 0), fx)
        oy = min(max((top + bot) / 2 - h * .42, 0), fy)
        oy = max(0, min(oy, top - .035 * ih))  # never cut the top of the head; keep a little headroom
    else:
        px, py = [float(v.strip("%")) / 100 for v in (pos or "50% 22%").split()[:2]]
        ox, oy = px * fx, py * fy
    return im.crop((round(ox), round(oy), round(ox) + w, round(oy) + h))


def rounded_mask(w, h, r):
    m = Image.new("L", (w * 2, h * 2), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w * 2 - 1, h * 2 - 1), r * 2, fill=255)
    return m.resize((w, h), Image.LANCZOS)


def wrap(draw, text, f, maxw, lines):
    words, out, cur = text.split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if draw.textlength(t, font=f) <= maxw: cur = t
        else:
            if cur: out.append(cur)
            cur = wd
    if cur: out.append(cur)
    if len(out) > lines:
        out = out[:lines]
        while draw.textlength(out[-1] + "…", font=f) > maxw and " " in out[-1]: out[-1] = out[-1].rsplit(" ", 1)[0]
        out[-1] = out[-1].rstrip(" ,·-") + "…"
    return out


def spaced(draw, xy, text, f, fill, track):
    x, y = xy
    for ch in text:
        draw.text((x, y), ch, font=f, fill=fill); x += draw.textlength(ch, font=f) + track
    return x


def spaced_len(draw, text, f, track): return sum(draw.textlength(c, font=f) + track for c in text) - track


def crest(img, x, y, d):
    big = Image.new("RGBA", (d * 4, d * 4), (0, 0, 0, 0)); g = ImageDraw.Draw(big); D = d * 4
    g.ellipse((4, 4, D - 4, D - 4), fill=(107, 18, 38, 255), outline=GOLD + (255,), width=max(4, D // 28))
    f = font("Fraunces.ttf", int(D * .36), wght=560, opsz=72)
    tw = g.textlength("HA", font=f); g.text(((D - tw) / 2, D * .27), "HA", font=f, fill=GOLD)
    img.alpha_composite(big.resize((d, d), Image.LANCZOS), (x, y))


def render(r, photo, face):
    a, b, foil = THEMES.get(r.get("card_theme") or "crimson", THEMES["crimson"])
    A, B, FOIL = rgb(a), rgb(b), rgb(foil)
    base = Image.new("RGBA", (W, H), (10, 8, 9, 255))
    # backdrop: the photo, blurred and dark, under a theme glow
    if photo:
        bg = cover(photo, W, H, "50% 30%").filter(ImageFilter.GaussianBlur(38))
        bg = Image.blend(bg, Image.new("RGB", (W, H), B), .72)
        base.alpha_composite(bg.convert("RGBA"))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    gd.ellipse((-260, -220, 760, 820), fill=A + (150,))
    base.alpha_composite(glow.filter(ImageFilter.GaussianBlur(120)))
    shade = Image.new("L", (W, 1)); [shade.putpixel((x, 0), int(150 * max(0, (x - 420) / 780))) for x in range(W)]
    base.alpha_composite(Image.merge("RGBA", (*[Image.new("L", (W, H), 0)] * 3, shade.resize((W, H)))))
    d = ImageDraw.Draw(base)

    # the card
    cx, cy, cw, ch = 64, 50, 396, 530
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle((cx + 6, cy + 22, cx + cw + 6, cy + ch + 22), 30, fill=(0, 0, 0, 190))
    base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(22)))
    if photo:
        card = cover(photo, cw, ch, r.get("card_pos") if r.get("card_photo_url") else None, None if r.get("card_photo_url") else face).convert("RGBA")
    else:
        card = Image.new("RGBA", (cw, ch), A + (255,)); cd = ImageDraw.Draw(card)
        ini = "".join(w[0] for w in re.sub(r"^(Dr|Congresswoman|Congressman|Rev|Hon)\.?\s+", "", r["full_name"]).split()[:2]).upper()
        f = font("Fraunces.ttf", 170, wght=500, opsz=144); tw = cd.textlength(ini, font=f)
        cd.text(((cw - tw) / 2, ch / 2 - 120), ini, font=f, fill=FOIL)
    grad = Image.new("L", (1, ch)); [grad.putpixel((0, y), int(215 * max(0, (y - ch * .62) / (ch * .38)) ** 1.3)) for y in range(ch)]
    card.alpha_composite(Image.merge("RGBA", (*[Image.new("L", (cw, ch), 0)] * 3, grad.resize((cw, ch)))))
    tg = Image.new("L", (1, ch)); [tg.putpixel((0, y), int(150 * max(0, 1 - y / 110) ** 1.6)) for y in range(ch)]
    card.alpha_composite(Image.merge("RGBA", (*[Image.new("L", (cw, ch), 0)] * 3, tg.resize((cw, ch)))))
    cdr = ImageDraw.Draw(card)
    cdr.rounded_rectangle((12, 12, cw - 13, ch - 13), 20, outline=FOIL + (150,), width=2)
    cdr.rounded_rectangle((0, 0, cw - 1, ch - 1), 30, outline=FOIL + (230,), width=3)
    crest(card, 26, 26, 34)
    mono = font("PlexMono.ttf", 14)
    no = f"NO. {int(r.get('member_no') or 0):04d}"
    spaced(cdr, (cw - 26 - spaced_len(cdr, no, mono, 2.5), 35), no, mono, FOIL, 2.5)
    if r.get("school"):
        sch = r["school"].upper()
        f2 = font("PlexMono.ttf", 13)
        while spaced_len(cdr, sch, f2, 2) > cw - 56 and len(sch) > 4: sch = sch[:-2].rstrip() + "…"
        spaced(cdr, (28, ch - 52), sch, f2, FOIL, 2)
    mask = rounded_mask(cw, ch, 30)
    base.paste(card, (cx, cy), Image.composite(card, Image.new("RGBA", (cw, ch), (0, 0, 0, 0)), mask).split()[3])

    # text column
    x, maxw = 520, W - 520 - 64
    crest(base, x, 60, 40)
    spaced(d, (x + 54, 72), "HBCU ACHIEVERS", font("PlexMono.ttf", 16), GOLD, 4)

    if r.get("is_honoree"): pill = f"{r.get('honoree_year') or ''} HONOREE".strip()
    elif r.get("slug") in ("christopher-smith", "makeda-mclune"): pill = "FOUNDER"
    else: pill = "VERIFIED ACHIEVER" if r.get("verified") else "ACHIEVER"
    pf = font("PlexMono.ttf", 14); pw = spaced_len(d, pill, pf, 2.5)
    y = 138
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
    od.rounded_rectangle((x, y, x + pw + 32, y + 34), 17, fill=(233, 207, 149, 26), outline=GOLD + (150,), width=1)
    od.line((x, 500, W - 64, 500), fill=GOLD + (70,), width=1)
    base.alpha_composite(ov); d = ImageDraw.Draw(base)
    spaced(d, (x + 16, y + 8), pill, pf, GOLD, 2.5)
    y += 58

    name = r["full_name"]
    for size in (74, 68, 62, 56, 50, 46):
        nf = font("Fraunces.ttf", size, wght=560, opsz=144, soft=30)
        lines = wrap(d, name, nf, maxw, 2)
        if not lines[-1].endswith("…") and (len(lines) == 1 or size <= 62): break
    for ln in lines:
        d.text((x, y), ln, font=nf, fill=INK); y += int(size * 1.06)
    y += 14
    if r.get("headline"):
        hf = font("Manrope.ttf", 27, wght=500)
        for ln in wrap(d, r["headline"], hf, maxw, 2):
            d.text((x, y), ln, font=hf, fill=(226, 216, 206)); y += 38
    y += 10
    where = " · ".join(v for v in [r.get("school"), ("Class of " + str(r["class_year"])) if r.get("class_year") else "",
                                    ", ".join(v for v in [r.get("city"), r.get("state")] if v)] if v)
    if where:
        wf = font("Manrope.ttf", 21, wght=600)
        d.text((x, y), wrap(d, where, wf, maxw, 1)[0], font=wf, fill=GOLD2)

    # bottom: stats + url
    cnt = lambda k: (r.get(k) or [{"count": 0}])[0]["count"]
    stats = [(cnt("legacy_entries"), "MILESTONES"), (cnt("honors"), "HONORS"), (cnt("profile_media"), "PHOTOS")]
    stats = [s for s in stats if s[0]]
    by = 500
    sx, sf, lf = x, font("Fraunces.ttf", 44, wght=500, opsz=96), font("PlexMono.ttf", 12)
    for n, lab in stats:
        d.text((sx, by + 18), str(n), font=sf, fill=GOLD)
        spaced(d, (sx, by + 74), lab, lf, MUTE, 2)
        sx += max(d.textlength(str(n), font=sf), spaced_len(d, lab, lf, 2)) + 40
    uf, cf = font("Manrope.ttf", 22, wght=700), font("Manrope.ttf", 17, wght=600)
    u, c = "hbcuachievers.com", "View the full profile  →"
    d.text((W - 64 - d.textlength(u, font=uf), by + 28), u, font=uf, fill=INK)
    d.text((W - 64 - d.textlength(c, font=cf), by + 62), c, font=cf, fill=GOLD)
    return base.convert("RGB")


def esc(s): return html.escape(s or "", quote=True)


def page(r, route, img_url, noindex):
    who = r["full_name"]
    desc = " · ".join(v for v in [r.get("headline"), r.get("school")] if v) or "Profile on HBCU Achievers, the living yearbook of the HBCU family."
    title = f"{who} · Achiever Card · HBCU Achievers" if route == "card" else f"{who} · HBCU Achievers"
    url = f"{SITE}/{route}/{r['slug']}/"
    target = f"/#/{route}/{r['slug']}"
    return f"""<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8">
<title>{esc(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
{'<meta name="robots" content="noindex">' if noindex else ''}
<link rel="canonical" href="{url}">
<meta name="description" content="{esc(desc)}">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="HBCU Achievers">
<meta property="og:title" content="{esc(who)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img_url}">
<meta property="og:image:secure_url" content="{img_url}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="{W}">
<meta property="og:image:height" content="{H}">
<meta property="og:image:alt" content="{esc(who)}'s HBCU Achievers card">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(who)}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{img_url}">
<meta http-equiv="refresh" content="0; url={target}">
<script>location.replace("{target}");</script>
<style>body{{background:#0a0809;color:#f6f0e8;font:16px system-ui;display:grid;place-items:center;min-height:100vh;margin:0}}a{{color:#e9cf95}}</style>
</head><body><a href="{target}">Open {esc(who)}'s profile</a></body></html>
"""


def write_if_changed(path, data):
    full = os.path.join(ROOT, path)
    if os.path.exists(full) and open(full, "rb").read() == data: return False
    os.makedirs(os.path.dirname(full), exist_ok=True)
    open(full, "wb").write(data); return True


def main():
    only = sys.argv[1:]
    rows = fetch_profiles()
    photos, fbox = static_photos(), faces()
    noindex = 'content="noindex' in open(os.path.join(ROOT, "index.html")).read()
    changed, live, pics = 0, set(), {}
    for r in rows:
        if only and r["slug"] not in only: continue
        live.add(r["slug"])
        src = r.get("card_photo_url") or r.get("photo_url") or photos.get(r["slug"], "")
        if src and not src.startswith("http") and not src.startswith("/"): src = "/" + src
        img = load_image(SITE + src if src.startswith("/") else src)
        face = fbox.get((src or "").split("/")[-1].split("?")[0])
        pics[r["slug"]] = (img, face)
        buf = io.BytesIO(); render(r, img, face).save(buf, "JPEG", quality=86, optimize=True, progressive=True)
        jpg = buf.getvalue()
        changed += write_if_changed(f"og/{r['slug']}.jpg", jpg)
        img_url = f"{SITE}/og/{r['slug']}.jpg?v={hashlib.sha1(jpg).hexdigest()[:10]}"
        for route in ("p", "card"):
            changed += write_if_changed(f"{route}/{r['slug']}/index.html", page(r, route, img_url, noindex).encode())
        print(("✓ " if img else "· ") + r["slug"])
    if not only:  # profiles that were unpublished: remove their previews
        import shutil
        for route in ("p", "card"):
            d = os.path.join(ROOT, route)
            for s in (os.listdir(d) if os.path.isdir(d) else []):
                if s not in live: shutil.rmtree(os.path.join(d, s)); changed += 1
        d = os.path.join(ROOT, "og")
        for f in (os.listdir(d) if os.path.isdir(d) else []):
            if f.endswith(".jpg") and f[:-4] not in live: os.remove(os.path.join(d, f)); changed += 1
    if not only:  # school and class pages
        sys.path.insert(0, os.path.dirname(__file__)); import classes
        changed += classes.build(sys.modules[__name__], rows, pics, noindex)
    print(f"{len(live)} profiles, {changed} files changed")


if __name__ == "__main__":
    main()
