"""Pascaproses aset pembuka cangkir (docs/design/pembuka-cangkir.md §4.3, §4.4).

Subperintah:
  grid   salinan 50 persen dengan kisi berlabel koordinat penuh, untuk mengukur fit.json
  logo   logo asli Jangkar ditempel melengkung di badan cangkir (pemetaan balik per piksel)
  data   tekstur web: warna 2000/1200, peta aliran dan bobot cairan 512, kedalaman 1024, cangkir.json
  beans  atlas biji HD 1536 x 1152 (4 pose, 3 tingkat kabur premultiplied) plus .json

Hanya Pillow dan numpy.
"""

from __future__ import annotations

import argparse
import json
import math
import random
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from revisi_assets import _dilate, _erode, _save_webp, _trim_alpha  # noqa: E402


# ------------------------------------------------------------------ bantu


def _gauss(arr: np.ndarray, sigma: float) -> np.ndarray:
    """Gaussian terpisah di dua sumbu pertama, tepi direplikasi."""
    if sigma <= 0:
        return arr.astype(np.float32)
    r = max(1, int(math.ceil(sigma * 3)))
    x = np.arange(-r, r + 1, dtype=np.float32)
    w = np.exp(-(x * x) / (2 * sigma * sigma))
    w /= w.sum()
    a = arr.astype(np.float32)
    for axis in (0, 1):
        pad = [(0, 0)] * a.ndim
        pad[axis] = (r, r)
        p = np.pad(a, pad, mode="edge")
        out = np.zeros_like(a)
        n = a.shape[axis]
        for i, wi in enumerate(w):
            sl = [slice(None)] * a.ndim
            sl[axis] = slice(i, i + n)
            out += wi * p[tuple(sl)]
        a = out
    return a


def _smoothstep(a: float, b: float, v: np.ndarray) -> np.ndarray:
    t = np.clip((v - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def _font(size: int) -> ImageFont.ImageFont:
    try:
        return ImageFont.truetype("arial.ttf", size)
    except OSError:
        return ImageFont.load_default()


def _on_ground(img: Image.Image, color=(228, 219, 206)) -> Image.Image:
    bg = Image.new("RGBA", img.size, color + (255,))
    bg.alpha_composite(img.convert("RGBA"))
    return bg.convert("RGB")


def _bilinear(src: np.ndarray, x: np.ndarray, y: np.ndarray) -> np.ndarray:
    """Sampel bilinear `src` (H, W[, C]) di koordinat piksel x, y; di luar dijepit."""
    h, w = src.shape[:2]
    x = np.clip(x, 0, w - 1.001)
    y = np.clip(y, 0, h - 1.001)
    x0 = np.floor(x).astype(np.int32)
    y0 = np.floor(y).astype(np.int32)
    fx = x - x0
    fy = y - y0
    if src.ndim == 3:
        fx = fx[..., None]
        fy = fy[..., None]
    a = src[y0, x0]
    b = src[y0, x0 + 1]
    c = src[y0 + 1, x0]
    d = src[y0 + 1, x0 + 1]
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy


class Fit:
    """Geometri cangkir dari fit.json (piksel bingkai penuh 3072)."""

    def __init__(self, path: str, scale: float = 1.0, ox: float = 0.0, oy: float = 0.0):
        f = json.loads(Path(path).read_text(encoding="utf-8"))
        self.raw = f
        r = f["rim"]
        self.cx = (r["cx"] - ox) * scale
        self.cy = (r["cy"] - oy) * scale
        self.a = r["a"] * scale
        self.b = r["b"] * scale
        self.k = self.b / self.a
        self.A = math.radians(f["axisDeg"])
        self.ev = np.array([math.cos(self.A), math.sin(self.A)])
        self.eu = np.array([math.sin(self.A), -math.cos(self.A)])
        self.length = f["length"] * scale
        self.taper = f["taper"]
        self.label = f["label"]

    def radius(self, h):
        return self.a * (1 + (self.taper - 1) * h / self.length)

    def point(self, theta, h):
        """Titik permukaan (theta, h) ke koordinat gambar."""
        r = self.radius(h)
        px = self.cx + self.eu[0] * r * np.sin(theta) + self.ev[0] * (h + self.k * r * np.cos(theta))
        py = self.cy + self.eu[1] * r * np.sin(theta) + self.ev[1] * (h + self.k * r * np.cos(theta))
        return px, py

    def inverse(self, px: np.ndarray, py: np.ndarray):
        """Piksel ke (theta, h, r, |u|/r) di sisi depan cangkir."""
        dx = px - self.cx
        dy = py - self.cy
        u = dx * self.eu[0] + dy * self.eu[1]
        vv = dx * self.ev[0] + dy * self.ev[1]
        h = vv.copy()
        r = self.radius(h)
        theta = np.zeros_like(h)
        for _ in range(3):
            r = np.maximum(1e-3, self.radius(h))
            theta = np.arcsin(np.clip(u / r, -1, 1))
            h = vv - self.k * r * np.cos(theta)
        return theta, h, r, np.abs(u) / r

    def ellipse_pts(self, h: float, scale_r: float = 1.0, n: int = 96):
        t = np.linspace(-math.pi, math.pi, n)
        r = self.radius(h) * scale_r
        xs = self.cx + self.eu[0] * r * np.sin(t) + self.ev[0] * (h + self.k * r * np.cos(t))
        ys = self.cy + self.eu[1] * r * np.sin(t) + self.ev[1] * (h + self.k * r * np.cos(t))
        return list(zip(xs.tolist(), ys.tolist()))

    def body_mask(self, w: int, h: int) -> np.ndarray:
        img = Image.new("L", (w, h), 0)
        d = ImageDraw.Draw(img)
        d.polygon(self.ellipse_pts(0), fill=255)
        d.polygon(self.ellipse_pts(self.length), fill=255)
        a0 = self.point(np.array(-math.pi / 2), 0)
        a1 = self.point(np.array(math.pi / 2), 0)
        b1 = self.point(np.array(math.pi / 2), self.length)
        b0 = self.point(np.array(-math.pi / 2), self.length)
        d.polygon([tuple(map(float, p)) for p in (a0, a1, b1, b0)], fill=255)
        return np.array(img) > 127


# ------------------------------------------------------------------ grid


def cmd_grid(a: argparse.Namespace) -> None:
    img = Image.open(a.input).convert("RGBA")
    half = _on_ground(img).resize((img.width // 2, img.height // 2), Image.LANCZOS)
    d = ImageDraw.Draw(half)
    font = _font(14)
    step = a.step
    for x in range(0, img.width + 1, step):
        major = x % (step * 4) == 0
        d.line([(x / 2, 0), (x / 2, half.height)], fill=(200, 40, 40) if major else (120, 150, 210), width=1)
        if major:
            d.text((x / 2 + 2, 2), str(x), fill=(160, 20, 20), font=font)
    for y in range(0, img.height + 1, step):
        major = y % (step * 4) == 0
        d.line([(0, y / 2), (half.width, y / 2)], fill=(200, 40, 40) if major else (120, 150, 210), width=1)
        if major:
            d.text((2, y / 2 + 2), str(y), fill=(160, 20, 20), font=font)
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    half.save(a.out)
    print(a.out, half.size)


# ------------------------------------------------------------------ logo


def _hex(c: str) -> np.ndarray:
    c = c.lstrip("#")
    return np.array([int(c[i : i + 2], 16) for i in (0, 2, 4)], dtype=np.float32) / 255


def cmd_logo(a: argparse.Namespace) -> None:
    img = Image.open(a.input).convert("RGBA")
    W, H = img.size
    arr = np.asarray(img).astype(np.float32) / 255
    fit = Fit(a.fit)
    f = fit.raw
    lab = fit.label

    logo = Image.open(a.logo).convert("RGBA")
    la = np.asarray(logo).astype(np.float32) / 255
    lum = 0.2126 * la[..., 0] + 0.7152 * la[..., 1] + 0.0722 * la[..., 2]
    ink_src = (1 - lum) * la[..., 3]
    lh, lw = ink_src.shape
    aspect = lw / lh

    Hl = (lab["v1"] - lab["v0"]) * fit.length
    Wl = aspect * Hl
    thetaC = math.radians(lab.get("thetaC", 0))
    light = math.radians(f.get("lightDeg", -35))

    # Wilayah kerja: kotak di sekitar badan cangkir.
    pad = fit.a * 1.3 + fit.length
    x0, x1 = int(max(0, fit.cx - pad)), int(min(W, fit.cx + pad))
    y0, y1 = int(max(0, fit.cy - pad)), int(min(H, fit.cy + pad))
    ys, xs = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    theta, h, r, _ = fit.inverse(xs, ys)
    lx = r * (theta - thetaC) / Wl + 0.5
    ly = (h - lab["v0"] * fit.length) / Hl
    cos_t = np.cos(theta)
    inside = (lx >= 0) & (lx <= 1) & (ly >= 0) & (ly <= 1) & (cos_t > 0.05)
    ink_a = np.where(inside, _bilinear(ink_src, lx * (lw - 1), ly * (lh - 1)), 0)
    ink_a = ink_a * _smoothstep(0.05, 0.35, cos_t)
    ink_a = np.clip(_gauss(ink_a, 0.7), 0, 1)

    ink = _hex(f.get("ink", "#D9B24C"))
    shade = 0.62 + 0.55 * np.maximum(0, np.cos(theta - light))
    col = ink[None, None, :] * shade[..., None]
    orig = arr[y0:y1, x0:x1, :3]
    L = 0.2126 * orig[..., 0] + 0.7152 * orig[..., 1] + 0.0722 * orig[..., 2]
    col = col + (np.maximum(0, L - 0.80) * 1.5 * ink_a)[..., None]
    col = np.clip(col, 0, 1)
    m = (ink_a * f.get("inkOpacity", 0.94))[..., None]
    arr[y0:y1, x0:x1, :3] = orig * (1 - m) + col * m

    out = Image.fromarray((np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    out.save(a.out)
    print(a.out, out.size)

    mask = np.zeros((H, W), dtype=np.float32)
    mask[y0:y1, x0:x1] = m[..., 0]
    Image.fromarray((mask * 255 + 0.5).astype(np.uint8), "L").save(a.ink_mask)
    print(a.ink_mask)

    if a.debug:
        dbg = _on_ground(out).resize((W // 2, H // 2), Image.LANCZOS)
        d = ImageDraw.Draw(dbg)
        half = lambda pts: [(x / 2, y / 2) for x, y in pts]  # noqa: E731
        d.line(half(fit.ellipse_pts(0)) + half(fit.ellipse_pts(0)[:1]), fill=(220, 30, 30), width=2)
        d.line(half(fit.ellipse_pts(fit.length)) + half(fit.ellipse_pts(fit.length)[:1]), fill=(220, 30, 30), width=2)
        for s in (-1, 1):
            p0 = fit.point(np.array(s * math.pi / 2), 0)
            p1 = fit.point(np.array(s * math.pi / 2), fit.length)
            d.line([(float(p0[0]) / 2, float(p0[1]) / 2), (float(p1[0]) / 2, float(p1[1]) / 2)], fill=(30, 90, 220), width=2)
        # Kotak label: tepi kiri, kanan, atas, bawah di permukaan.
        hv = np.linspace(lab["v0"] * fit.length, lab["v1"] * fit.length, 40)
        for edge in (-0.5, 0.5):
            pts = []
            for hh in hv:
                rr = fit.radius(hh)
                th = thetaC + edge * Wl / rr
                px, py = fit.point(np.array(th), hh)
                pts.append((float(px) / 2, float(py) / 2))
            d.line(pts, fill=(20, 160, 60), width=2)
        for hh in (lab["v0"] * fit.length, lab["v1"] * fit.length):
            rr = fit.radius(hh)
            ths = np.linspace(thetaC - 0.5 * Wl / rr, thetaC + 0.5 * Wl / rr, 40)
            pts = [(float(fit.point(np.array(t), hh)[0]) / 2, float(fit.point(np.array(t), hh)[1]) / 2) for t in ths]
            d.line(pts, fill=(20, 160, 60), width=2)
        dbg.save(a.debug)
        print(a.debug)


# ------------------------------------------------------------------ data


def _geodesic(region: np.ndarray, seed: np.ndarray) -> np.ndarray:
    INF = np.float32(1e9)
    dist = np.where(seed & region, 0, INF).astype(np.float32)
    steps = [(-1, 0, 1.0), (1, 0, 1.0), (0, -1, 1.0), (0, 1, 1.0), (-1, -1, 1.414), (-1, 1, 1.414), (1, -1, 1.414), (1, 1, 1.414)]
    for _ in range(4000):
        prev = dist
        p = np.pad(dist, 1, constant_values=INF)
        best = dist.copy()
        h, w = dist.shape
        for dy, dx, c in steps:
            best = np.minimum(best, p[1 + dy : 1 + dy + h, 1 + dx : 1 + dx + w] + c)
        dist = np.where(region, best, INF)
        if np.array_equal(dist, prev):
            break
    return dist


def _resize_f(arr: np.ndarray, size: tuple[int, int]) -> np.ndarray:
    return np.asarray(Image.fromarray(arr.astype(np.float32), "F").resize(size, Image.BILINEAR))


def cmd_data(a: argparse.Namespace) -> None:
    src = Image.open(a.input).convert("RGBA")
    W, H = src.size
    alpha_full = np.asarray(src.getchannel("A"))
    ys, xs = np.nonzero(alpha_full > 8)
    m = 32
    box = (max(0, xs.min() - m), max(0, ys.min() - m), min(W, xs.max() + 1 + m), min(H, ys.max() + 1 + m))
    color = src.crop(box)
    depth = Image.open(a.depth).convert("L").resize((W, H), Image.BILINEAR).crop(box)
    inkm = Image.open(a.ink_mask).convert("L").crop(box) if a.ink_mask else None
    cw, ch = color.size
    aspect = cw / ch
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)

    # 2. kerja di 384 sisi panjang
    s = 384 / max(cw, ch)
    ww, wh = max(1, round(cw * s)), max(1, round(ch * s))
    small = color.resize((ww, wh), Image.LANCZOS)
    al = np.asarray(small.getchannel("A")).astype(np.float32) / 255
    hsv = np.asarray(small.convert("RGB").convert("HSV")).astype(np.float32)
    hue = hsv[..., 0] * 360 / 255
    sat = hsv[..., 1] / 255
    val = hsv[..., 2] / 255
    # Rumus rencana (V < 0,55 dan S > 0,22) hanya menangkap kopi gelap; cipratan amber yang tembus cahaya
    # terang (V sampai 0,95) ikut hilang dan alirannya putus. Kaca dan latar hangat bersaturasi rendah
    # (S < 0,15), jadi saturasi saja cukup memisahkan cairan (E2a, 2026-12-01).
    liq = (al > 0.5) & (((sat > 0.35) & (hue <= 50) & (val < 0.97)) | (val < 0.22))
    liq = _erode(_dilate(liq, 4), 4)
    if inkm is not None:
        ink_small = np.asarray(inkm.resize((ww, wh), Image.BILINEAR)) > 20
        liq &= ~_dilate(ink_small, 2)
    soft = np.clip(_gauss(liq.astype(np.float32), 1.5), 0, 1)

    # 3. badan cangkir
    fit = Fit(a.fit, scale=s, ox=box[0], oy=box[1])
    # Badan dilebarkan 12 px: model taper lurus lebih sempit dari mangkuk yang membulat, dan dinding mangkuk
    # tidak boleh terbaca sebagai cipratan.
    body = _dilate(fit.body_mask(ww, wh), 12)
    rim_in = Image.new("L", (ww, wh), 0)
    ImageDraw.Draw(rim_in).polygon(fit.ellipse_pts(0, 0.95), fill=255)
    rim_in = np.asarray(rim_in) > 127
    seed = liq & rim_in
    # Pita bibir yang dilebarkan menjembatani benih ke cipratan melewati badan yang dilebarkan.
    rim_zone = Image.new("L", (ww, wh), 0)
    ImageDraw.Draw(rim_zone).polygon(fit.ellipse_pts(0), fill=255)
    rim_zone = _dilate(np.asarray(rim_zone) > 127, 14)
    splash = (liq & ~body) | (liq & rim_zone) | seed

    # 4. jarak geodesik
    dist = _geodesic(splash, seed)
    reached = dist < 1e8
    dmax = float(dist[reached].max()) if reached.any() else 1.0
    dn = np.where(reached, dist / max(1.0, dmax), 1.0).astype(np.float32)
    detached = splash & ~reached

    # 5. aliran
    dfill = np.where(splash, dn, 1.0)
    g = _gauss(dfill, 2)
    gy, gx = np.gradient(g)
    n = np.hypot(gx, gy) + 1e-8
    fx = np.where(splash & reached, gx / n, 0)
    fy = np.where(splash & reached, gy / n, 0)
    fx = _gauss(fx, 3)
    fy = _gauss(fy, 3)
    n = np.hypot(fx, fy) + 1e-8
    fx = np.where(splash, fx / n, 0)
    fy = np.where(splash, fy / n, 0)

    weight = np.zeros_like(dn)
    weight[liq & body] = 0.35
    weight[splash & reached] = 1.0
    weight[detached] = 0.6
    weight = weight * soft
    weight = np.maximum(weight, 0)

    # 6. data 512
    ds = 512 / max(cw, ch)
    dw, dh = max(1, round(cw * ds)), max(1, round(ch * ds))
    R = _resize_f(0.5 + 0.5 * fx, (dw, dh))
    G = _resize_f(0.5 + 0.5 * fy, (dw, dh))
    B = _resize_f(np.where(splash, dn, 0), (dw, dh))
    A = _resize_f(weight, (dw, dh))
    rgba = np.stack([R, G, B, A], -1)
    Image.fromarray((np.clip(rgba, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA").save(out / "cangkir-data.png", optimize=True)
    print(out / "cangkir-data.png", (dw, dh))

    # 7. kedalaman
    dep = np.asarray(depth).astype(np.float32) / 255
    alc = np.asarray(color.getchannel("A")).astype(np.float32) / 255
    inside = alc > 0.5
    lo, hi = np.percentile(dep[inside], [2, 98]) if inside.any() else (0.0, 1.0)
    dep = np.clip((dep - lo) / max(1e-4, hi - lo), 0, 1) * alc
    ds2 = 1024 / max(cw, ch)
    dsize = (max(1, round(cw * ds2)), max(1, round(ch * ds2)))
    dep = _resize_f(dep, dsize)
    dep = np.clip(_gauss(dep, 1.5), 0, 1)
    dimg = Image.fromarray((dep * 255 + 0.5).astype(np.uint8), "L").convert("RGB")
    _save_webp(dimg, out / "cangkir-depth.webp", 92)

    # 8. 64 titik ujung
    tipmask = (B > 0.82) & (A > 0.5)
    cand = list(zip(*np.nonzero(tipmask)))
    rng = random.Random(7)
    rng.shuffle(cand)
    tips: list[tuple[int, int]] = []
    for spacing in (12, 8, 5, 3, 0):
        for y, x in cand:
            if len(tips) >= 64:
                break
            if all((x - tx) ** 2 + (y - ty) ** 2 >= spacing * spacing for ty, tx in tips):
                tips.append((y, x))
        if len(tips) >= 64:
            break
    if not tips:
        raise SystemExit("tidak ada ujung cipratan (jarak > 0,82); periksa topeng cairan")
    while len(tips) < 64:
        tips.append(tips[len(tips) % max(1, len(tips))])
    dep512 = _resize_f(dep, (dw, dh))
    tip_json = []
    for y, x in tips:
        tip_json.append(
            {
                "x": round((x + 0.5) / dw, 5),
                "y": round((y + 0.5) / dh, 5),
                "dx": round(float(R[y, x] * 2 - 1), 4),
                "dy": round(float(G[y, x] * 2 - 1), 4),
                "depth": round(float(dep512[y, x]), 4),
            }
        )

    # 9. warna
    sizes = {}
    for side, q in ((2000, 90), (1200, 88), (800, 86)):
        k = side / max(cw, ch)
        im = color.resize((max(1, round(cw * k)), max(1, round(ch * k))), Image.LANCZOS)
        _save_webp(im, out / f"cangkir-{side}.webp", q)
        sizes[str(side)] = list(im.size)

    meta = {"crop": list(map(int, box)), "aspect": round(aspect, 5), "sizes": sizes, "data": [dw, dh], "tips": tip_json}
    (out / "cangkir.json").write_text(json.dumps(meta, indent=1) + "\n", encoding="utf-8")
    print(out / "cangkir.json", "aspek", round(aspect, 4))

    if a.debug:
        def panel(arr2: np.ndarray) -> Image.Image:
            return Image.fromarray((np.clip(arr2, 0, 1) * 255).astype(np.uint8)).convert("RGB").resize((ww, wh))

        ang = (np.arctan2(fy, fx) / (2 * np.pi)) % 1
        hsvf = np.stack([ang * 255, np.where(splash, 255, 0), np.where(splash, 255, 40)], -1).astype(np.uint8)
        panels = [
            _on_ground(small),
            panel(soft),
            Image.fromarray(hsvf, "HSV").convert("RGB"),
            panel(np.where(splash, dn, 0)),
            panel(_resize_f(dep, (ww, wh))),
            panel(body.astype(np.float32) * 0.5 + seed * 0.5),
        ]
        sheet = Image.new("RGB", (ww * 3 + 20, wh * 2 + 10), (40, 40, 40))
        for i, p in enumerate(panels):
            sheet.paste(p, ((i % 3) * (ww + 10), (i // 3) * (wh + 10)))
        dd = ImageDraw.Draw(sheet)
        for i, name in enumerate(["warna", "cairan", "aliran", "jarak", "kedalaman", "badan+benih"]):
            dd.text(((i % 3) * (ww + 10) + 6, (i // 3) * (wh + 10) + 4), name, fill=(255, 60, 60), font=_font(16))
        Path(a.debug).parent.mkdir(parents=True, exist_ok=True)
        sheet.save(a.debug)
        print(a.debug)


# ------------------------------------------------------------------ beans

CELL = 384
BEAN_LONG = 280
BLURS = [0, 5, 14]


def _rotate_upright(img: Image.Image) -> Image.Image:
    a = np.asarray(img.getchannel("A")).astype(np.float32)
    ys, xs = np.nonzero(a > 128)
    if len(xs) < 10:
        return img
    c = np.cov(np.stack([xs - xs.mean(), ys - ys.mean()]))
    vals, vecs = np.linalg.eigh(c)
    vx, vy = vecs[:, np.argmax(vals)]
    ang = math.degrees(math.atan2(vy, vx))
    # Putar supaya sumbu panjang tegak (90 derajat di koordinat gambar).
    return _trim_alpha(img.rotate(ang - 90, resample=Image.BICUBIC, expand=True))


def _blur_premult(img: np.ndarray, sigma: float) -> np.ndarray:
    if sigma <= 0:
        return img
    a = img[..., 3:4]
    rgb = _gauss(img[..., :3] * a, sigma)
    ab = _gauss(a, sigma)
    out = np.concatenate([rgb / np.maximum(ab, 1e-4), ab], -1)
    return np.clip(out, 0, 1)


def cmd_beans(a: argparse.Namespace) -> None:
    src = Path(a.input)
    atlas = np.zeros((CELL * len(BLURS), CELL * 4, 4), dtype=np.float32)
    for c in range(4):
        bean = _trim_alpha(Image.open(src / f"biji-gelap-{c + 1}.png").convert("RGBA"))
        bean = _rotate_upright(bean)
        s = BEAN_LONG / max(bean.size)
        bean = bean.resize((max(1, round(bean.size[0] * s)), max(1, round(bean.size[1] * s))), Image.LANCZOS)
        cell = Image.new("RGBA", (CELL, CELL), (0, 0, 0, 0))
        cell.alpha_composite(bean, ((CELL - bean.size[0]) // 2, (CELL - bean.size[1]) // 2))
        base = np.asarray(cell).astype(np.float32) / 255
        for r, sigma in enumerate(BLURS):
            atlas[r * CELL : (r + 1) * CELL, c * CELL : (c + 1) * CELL] = _blur_premult(base, sigma)
    img = Image.fromarray((atlas * 255 + 0.5).astype(np.uint8), "RGBA")
    out = Path(a.out)
    _save_webp(img, out, 90)
    meta = {"cols": 4, "rows": len(BLURS), "cell": CELL, "blur": BLURS}
    out.with_suffix(".json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("grid")
    p.add_argument("--in", dest="input", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--step", type=int, default=128)
    p = sub.add_parser("logo")
    p.add_argument("--in", dest="input", required=True)
    p.add_argument("--logo", required=True)
    p.add_argument("--fit", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--ink-mask", dest="ink_mask", required=True)
    p.add_argument("--debug")
    p = sub.add_parser("data")
    p.add_argument("--in", dest="input", required=True)
    p.add_argument("--depth", required=True)
    p.add_argument("--fit", required=True)
    p.add_argument("--ink-mask", dest="ink_mask")
    p.add_argument("--out", required=True)
    p.add_argument("--debug")
    p = sub.add_parser("beans")
    p.add_argument("--in", dest="input", required=True)
    p.add_argument("--out", required=True)
    a = ap.parse_args()
    {"grid": cmd_grid, "logo": cmd_logo, "data": cmd_data, "beans": cmd_beans}[a.cmd](a)


if __name__ == "__main__":
    main()
