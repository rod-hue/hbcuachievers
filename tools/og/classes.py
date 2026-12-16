"""Link previews for school and class pages (imported by build.py).

school/<slug>/index.html         every HBCU; forwards to #/school/<slug>, or to #/class/<slug>/<year> with ?class=<year>
class/<slug>/<year>/index.html   every class year that has at least one published member
og/school/<slug>.jpg, og/class/<slug>-<year>.jpg   1200x630 cards with the members' faces
Invites for a class nobody has claimed yet use /school/<slug>/?class=<year>, so group chats still get a real preview.
"""
import hashlib, html, io, os, re, shutil
from PIL import Image, ImageDraw, ImageFilter

W, H = 1200, 630
INK, MUTE, GOLD, GOLD2, WINE = (246, 240, 232), (196, 186, 176), (233, 207, 149), (201, 163, 90), (122, 21, 48)


def slugify(s):
    s = (s or "").lower().replace("&", " and ")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def load_schools(root):
    js = open(os.path.join(root, "assets/js/data.js")).read()
    block = js[js.index("HA.schools = ["):]
    block = block[:block.index("];")]
    return [{"name": n, "city": c, "st": st} for n, c, st in re.findall(r'\["([^"]+)","([^"]*)","([A-Z]{2})"\]', block)]


def school_of(name, schools):  # mirrors schoolOf() in app.js
    if not name: return None
    n = name.lower().strip()
    for s in schools:
        if s["name"].lower() == n: return s
    for s in schools:
        sn = s["name"].lower()
        if sn.startswith(n + " ") or n.startswith(sn): return s
    return None


def short(s): return re.sub(r"^University of the ", "", re.sub(r" (University|College)$", "", s["name"]))


def face_circle(img, face, d):
    w, h = img.size
    if face:
        x0, y0, x1, y1, fh = face
        side = min(w, h, fh * h * 2.05)
        cx, cy = (x0 + x1) / 2 * w, (y0 + y1) / 2 * h - fh * h * .08
    else:
        side = min(w, h); cx, cy = w / 2, side / 2
    l = min(max(cx - side / 2, 0), w - side); t = min(max(cy - side / 2, 0), h - side)
    sq = img.crop((round(l), round(t), round(l + side), round(t + side))).resize((d, d), Image.LANCZOS).convert("RGBA")
    m = Image.new("L", (d * 3, d * 3), 0); ImageDraw.Draw(m).ellipse((0, 0, d * 3 - 1, d * 3 - 1), fill=255)
    sq.putalpha(m.resize((d, d), Image.LANCZOS))
    return sq


def render(B, kicker, title, sub, numeral, people, total):
    """B = the build module (fonts and helpers)."""
    base = Image.new("RGBA", (W, H), (10, 8, 9, 255))
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(glow).ellipse((-300, -260, 820, 760), fill=WINE + (170,))
    base.alpha_composite(glow.filter(ImageFilter.GaussianBlur(130)))
    # outlined numeral on the right
    if numeral:
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); od = ImageDraw.Draw(ov)
        nf = B.font("Fraunces.ttf", 470 if len(numeral) <= 3 else 300, wght=400, opsz=144)
        tw = od.textlength(numeral, font=nf)
        od.text((W - tw + 30, H / 2 - 330), numeral, font=nf, fill=(0, 0, 0, 0), stroke_width=2, stroke_fill=GOLD + (80,))
        base.alpha_composite(ov)
    d = ImageDraw.Draw(base)
    x = 72
    B.crest(base, x, 58, 40)
    B.spaced(d, (x + 54, 70), "HBCU ACHIEVERS", B.font("PlexMono.ttf", 16), GOLD, 4)
    kf = B.font("PlexMono.ttf", 17)
    B.spaced(d, (x, 150), kicker.upper()[:44], kf, GOLD, 3)
    y = 186
    for size in (76, 68, 60, 54):
        tf = B.font("Fraunces.ttf", size, wght=520, opsz=144, soft=30)
        lines = B.wrap(d, title, tf, 760, 2)
        if not lines[-1].endswith("…"): break
    for ln in lines:
        d.text((x, y), ln, font=tf, fill=INK); y += int(size * 1.05)
    y += 16
    sf = B.font("Manrope.ttf", 27, wght=500)
    for ln in B.wrap(d, sub, sf, 760, 2):
        d.text((x, y), ln, font=sf, fill=(226, 216, 206)); y += 38
    # faces
    by = 448
    if people:
        dia, step = 104, 78
        for i, (img, face) in enumerate(people[:7]):
            cx = x + i * step
            ring = Image.new("RGBA", (dia + 8, dia + 8), (0, 0, 0, 0)); ImageDraw.Draw(ring).ellipse((0, 0, dia + 7, dia + 7), fill=(10, 8, 9, 255), outline=GOLD + (230,), width=3)
            base.alpha_composite(ring, (cx - 4, by - 4)); base.alpha_composite(face_circle(img, face, dia), (cx, by))
        extra = total - min(7, len(people))
        if extra > 0:
            ex = x + min(7, len(people)) * step + 40
            d.text((ex, by + 30), f"+{extra}", font=B.font("Fraunces.ttf", 40, wght=500, opsz=96), fill=GOLD)
    else:
        d.rounded_rectangle((x, by + 10, x + 380, by + 84), 37, outline=GOLD + (160,), width=2)
        d.text((x + 30, by + 31), "Be the first to claim a spot", font=B.font("Manrope.ttf", 22, wght=700), fill=GOLD)
    uf, cf = B.font("Manrope.ttf", 22, wght=700), B.font("Manrope.ttf", 18, wght=600)
    d.text((W - 64 - d.textlength("hbcuachievers.com", font=uf), H - 92), "hbcuachievers.com", font=uf, fill=INK)
    c = "Find your classmates  →"
    d.text((W - 64 - d.textlength(c, font=cf), H - 58), c, font=cf, fill=GOLD)
    return base.convert("RGB")


def share_page(title, desc, url, img_url, js_target, fallback, noindex):
    e = lambda s: html.escape(s or "", quote=True)
    return f"""<!DOCTYPE html>
<html lang="en"><head>
<meta charset="utf-8">
<title>{e(title)} · HBCU Achievers</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
{'<meta name="robots" content="noindex">' if noindex else ''}
<link rel="canonical" href="{url}">
<meta name="description" content="{e(desc)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="HBCU Achievers">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{img_url}">
<meta property="og:image:secure_url" content="{img_url}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="{W}">
<meta property="og:image:height" content="{H}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{img_url}">
<script>{js_target}</script>
<noscript><meta http-equiv="refresh" content="0; url={fallback}"></noscript>
<style>body{{background:#0a0809;color:#f6f0e8;font:16px system-ui;display:grid;place-items:center;min-height:100vh;margin:0}}a{{color:#e9cf95}}</style>
</head><body><a href="{fallback}">Open on HBCU Achievers</a></body></html>
"""


def build(B, rows, pics, noindex):
    """rows: published profiles; pics: slug -> (PIL image or None, face box or None). Returns files changed."""
    root, site = B.ROOT, B.SITE
    schools = load_schools(root)
    by_school, by_class = {}, {}
    for r in rows:
        s = school_of(r.get("school"), schools)
        if not s: continue
        by_school.setdefault(s["name"], []).append(r)
        y = (r.get("class_year") or "").strip()
        if re.fullmatch(r"\d{4}", y): by_class.setdefault((s["name"], y), []).append(r)
    faces_of = lambda rs: [pics[r["slug"]] for r in rs if pics.get(r["slug"], (None,))[0] is not None]
    changed, keep_school, keep_class = 0, set(), set()

    def save(path, im):
        buf = io.BytesIO(); im.save(buf, "JPEG", quality=84, optimize=True, progressive=True); jpg = buf.getvalue()
        return B.write_if_changed(path, jpg), f"{site}/{path}?v={hashlib.sha1(jpg).hexdigest()[:10]}"

    for s in schools:
        slug = slugify(s["name"]); keep_school.add(slug)
        ms = by_school.get(s["name"], [])
        sub = (f"{len(ms)} {'achiever' if len(ms) == 1 else 'achievers'} from the yard. Find your class year and see who you walked with."
               if ms else "Find your class year and see who you walked the yard with.")
        c, img_url = save(f"og/school/{slug}.jpg", render(B, f"{s['city']}, {s['st']}", s["name"], sub, "", faces_of(ms), len(ms)))
        changed += c
        js = (f"var y=new URLSearchParams(location.search).get('class');"
              f"location.replace(/^\\d{{4}}$/.test(y||'')?'/#/class/{slug}/'+y:'/#/school/{slug}');")
        desc = f"Find your classmates from {s['name']} on HBCU Achievers, the living yearbook of the HBCU family."
        changed += B.write_if_changed(f"school/{slug}/index.html", share_page(f"{s['name']} · Find your classmates", desc, f"{site}/school/{slug}/",
                                                                               img_url, js, f"/#/school/{slug}", noindex).encode())
    for (name, y), ms in sorted(by_class.items()):
        s = next(x for x in schools if x["name"] == name); slug = slugify(name); keep_class.add((slug, y))
        n = len(ms)
        sub = f"{n} {'classmate is' if n == 1 else 'classmates are'} here from {short(s)} ’{y[2:]}. Claim your spot."
        c, img_url = save(f"og/class/{slug}-{y}.jpg", render(B, name, f"Class of {y}", sub, "’" + y[2:], faces_of(ms), n))
        changed += c
        desc = f"{n} {'member' if n == 1 else 'members'} of the {name} Class of {y} {'is' if n == 1 else 'are'} on HBCU Achievers. Find your classmates."
        changed += B.write_if_changed(f"class/{slug}/{y}/index.html", share_page(f"{short(s)} · Class of {y}", desc, f"{site}/class/{slug}/{y}/",
                                                                                 img_url, f"location.replace('/#/class/{slug}/{y}');", f"/#/class/{slug}/{y}", noindex).encode())
    # remove classes that no longer have members
    cdir = os.path.join(root, "class")
    for slug in (os.listdir(cdir) if os.path.isdir(cdir) else []):
        for y in os.listdir(os.path.join(cdir, slug)):
            if (slug, y) not in keep_class: shutil.rmtree(os.path.join(cdir, slug, y)); changed += 1
        if not os.listdir(os.path.join(cdir, slug)): os.rmdir(os.path.join(cdir, slug))
    odir = os.path.join(root, "og/class")
    for f in (os.listdir(odir) if os.path.isdir(odir) else []):
        m = re.match(r"(.+)-(\d{4})\.jpg$", f)
        if m and (m.group(1), m.group(2)) not in keep_class: os.remove(os.path.join(odir, f)); changed += 1
    print(f"{len(keep_school)} schools, {len(keep_class)} classes")
    return changed
