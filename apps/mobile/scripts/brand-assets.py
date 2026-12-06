"""LifeOS marka varliklarini assets/brand/*.svg kaynaklarindan uretir.

Kullanim: python apps/mobile/scripts/brand-assets.py
Gerekli: Python + PIL, headless Edge. Cikti deterministiktir.
"""
import math
import os
import re
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[3]
MOBILE = ROOT / "apps" / "mobile"
BRAND = MOBILE / "assets" / "brand"
ASSETS = MOBILE / "assets"
WEB = ROOT / "apps" / "web" / "public"
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
BG_TOP, BG_BOTTOM = "#1E1E24", "#111114"
SPLASH_BG = "#111114"
TILE_RX = 27


def read_inner(name):
    text = (BRAND / name).read_text(encoding="utf-8")
    return re.search(r"<svg[^>]*>(.*)</svg>", text, re.S).group(1)


def rects(inner):
    out = []
    for m in re.finditer(r"<rect ([^>]*)/>", inner):
        a = dict(re.findall(r'(\w+)="([^"]*)"', m.group(1)))
        out.append(tuple(float(a[k]) for k in ("x", "y", "width", "height", "rx")))
    return out


def to_white(inner):
    inner = re.sub(r"<defs>.*?</defs>", "", inner, flags=re.S)
    return re.sub(r'fill="url\(#\w+\)"', 'fill="#FFFFFF"', inner)


def tile_svg(inner, rx=0):
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">'
        f'<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{BG_TOP}"/>'
        f'<stop offset="1" stop-color="{BG_BOTTOM}"/></linearGradient></defs>'
        f'<rect width="120" height="120" rx="{rx}" fill="url(#bg)"/>{inner}</svg>'
    )


def compose(w, h, inner, scale, cx=60.0, cy=60.0, bg=None):
    """inner (120 birimlik koordinat) cx,cy noktasi tuval merkezine gelecek sekilde yerlestirilir."""
    tx, ty = w / 2 - cx * scale, h / 2 - cy * scale
    back = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
        f'{back}<g transform="translate({tx} {ty}) scale({scale})">{inner}</g></svg>'
    )


def fit_scale(inner, radius_px, cx=60.0, cy=60.0, margin=0.97):
    far = 0.0
    for x, y, w, h, rx in rects(inner):
        for px in (x, x + w):
            for py in (y, y + h):
                d = math.hypot(px - cx, py - cy) - rx * (math.sqrt(2) - 1)
                far = max(far, d)
    return radius_px * margin / far


def edge_render(svg, w, h, transparent):
    with tempfile.TemporaryDirectory() as tmp:
        html = Path(tmp) / "r.html"
        png = Path(tmp) / "r.png"
        html.write_text(
            '<html><body style="margin:0;background:transparent">' + svg + "</body></html>",
            encoding="utf-8",
        )
        args = [EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars",
                "--force-device-scale-factor=1", f"--window-size={w},{h}",
                f"--screenshot={png}", html.as_uri()]
        if transparent:
            args.insert(4, "--default-background-color=00000000")
        subprocess.run(args, check=True, capture_output=True, timeout=120)
        im = Image.open(png).convert("RGBA")
        if im.size != (w, h):
            im = im.crop((0, 0, w, h))
        return im


def make(svg_fn, size_w, size_h, transparent, opaque):
    """svg_fn(w, h) tuvali verir; kucuk boyutlar tam katsayi ile buyuk cizilip BOX ile indirilir."""
    k = max(1, math.ceil(512 / min(size_w, size_h)))
    im = edge_render(svg_fn(size_w * k, size_h * k), size_w * k, size_h * k, transparent)
    if k > 1:
        im = im.resize((size_w, size_h), Image.BOX)
    return im.convert("RGB") if opaque else im


def save(im, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    im.save(path, optimize=False)


def main():
    mark = read_inner("logo-mark.svg")
    noti = read_inner("logo-notification.svg")

    (BRAND / "logo-tile.svg").write_text(tile_svg(mark, TILE_RX) + "\n", encoding="utf-8")

    def _tile_canvas(inner, w, rx, pad, units=120):
        s = w / units
        c = units / 2
        body = f'<g transform="translate({c * s} {c * s}) scale({s * pad}) translate(-{c} -{c})">{inner}</g>'
        return (
            f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{w}" viewBox="0 0 {w} {w}">'
            f'<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{BG_TOP}"/>'
            f'<stop offset="1" stop-color="{BG_BOTTOM}"/></linearGradient></defs>'
            f'<rect width="{w}" height="{w}" rx="{rx * s}" fill="url(#bg)"/>{body}</svg>'
        )

    def tile(inner, size, rx=0, pad=1.0, units=120):
        return make(lambda w, h: _tile_canvas(inner, w, rx, pad, units), size, size, rx > 0, rx == 0)

    # iOS ikonu, giris ekrani logosu, web karosu
    save(tile(mark, 1024), ASSETS / "icon.png")
    save(tile(mark, 256, pad=0.94), ASSETS / "logo.png")
    save(tile(mark, 512, pad=0.94), WEB / "logo.png")
    save(tile(mark, 180), WEB / "apple-touch-icon.png")
    fav = read_inner("logo-favicon.svg")
    save(tile(fav, 32, 3.6, units=16), WEB / "favicon-32.png")
    save(tile(fav, 16, 3.6, units=16), WEB / "favicon-16.png")

    # Android adaptive: guvenli daire 66/108 (yaricap 33/108), tek renk varyant ayni olcekte
    r = 1024 * 33 / 108
    s_ad = fit_scale(mark, r)
    save(make(lambda w, h: compose(w, h, mark, s_ad * w / 1024), 1024, 1024, True, False),
         ASSETS / "adaptive-icon.png")
    save(make(lambda w, h: compose(w, h, to_white(mark), s_ad * w / 1024), 1024, 1024, True, False),
         ASSETS / "adaptive-icon-mono.png")

    # PWA maskable: guvenli alan yaricap %40
    for n in (192, 512):
        s_m = fit_scale(mark, n * 0.4)
        save(make(lambda w, h, n=n, s_m=s_m: _maskable(mark, w, n, s_m), n, n, False, True),
             WEB / f"icon-{n}.png")

    # Bildirim: 96 px izgarada integer geometri
    save(make(lambda w, h: compose(w, h, noti, w / 96, 48, 48), 96, 96, True, False),
         ASSETS / "notification-icon.png")

    # Splash
    sw, sh = 1284, 2778
    s_sp = 0.30 * sw / 66
    save(make(lambda w, h: compose(w, h, mark, s_sp * w / sw, cx=64, cy=57.5, bg=SPLASH_BG), sw, sh, False, True),
         ASSETS / "splash.png")


def _maskable(inner, w, n, s_m):
    s = w / n
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{w}" viewBox="0 0 {w} {w}">'
        f'<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{BG_TOP}"/>'
        f'<stop offset="1" stop-color="{BG_BOTTOM}"/></linearGradient></defs>'
        f'<rect width="{w}" height="{w}" fill="url(#bg)"/>'
        f'<g transform="translate({w / 2 - 60 * s_m * s} {w / 2 - 60 * s_m * s}) scale({s_m * s})">{inner}</g></svg>'
    )


if __name__ == "__main__":
    main()
