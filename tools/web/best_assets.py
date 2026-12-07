"""Pascaproses aset panggung best seller (docs/design/panggung-best-seller.md §4.3).

Subperintah:
  align  transformasi similaritas supaya pusat bibir, sudut sumbu, dan panjang gelas sama dengan target
  gold   tinta logo menjadi emas logam (gradien #8A6C10 ke #F6DC7A mengikuti cahaya, kilau di tepi atas)
  web    berkas web ketiga minuman sekaligus dengan SATU kotak potong bersama (pergantian tidak meloncat),
         termasuk peta aliran cipratan M-data.png dan titik ujung untuk tetes (pola pembuka cangkir)
  ice    atlas es 4x2 sel 256, baris kabur 0 dan 6 (blur premultiplied)

Mengimpor fungsi dari cangkir_assets.py. Hanya Pillow dan numpy.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
from cangkir_assets import Fit, _blur_premult, _gauss, _geodesic, _hex, _resize_f, _rotate_upright, _smoothstep  # noqa: E402
from revisi_assets import _dilate, _erode, _save_webp, _trim_alpha  # noqa: E402
import random  # noqa: E402


def _load_fit(path: str) -> dict:
    return json.loads(Path(path).read_text(encoding="utf-8"))


# ------------------------------------------------------------------ align


def cmd_align(a: argparse.Namespace) -> None:
    src = _load_fit(a.fit)
    tgt = _load_fit(a.target)
    img = Image.open(a.input).convert("RGBA")
    dep = Image.open(a.depth).convert("L").resize(img.size, Image.BILINEAR)
    W, H = img.size

    sl = tgt["length"] / src["length"]
    # --stretch: lebar bibir dan panjang gelas disamakan terpisah (skala dua sumbu dalam bingkai gelas),
    # karena generator membuat gelas dengan proporsi berbeda; tanpa itu bibir berselisih sampai 10 %.
    sw = tgt["rim"]["a"] / src["rim"]["a"] if a.stretch else sl
    sx, sy = src["rim"]["cx"], src["rim"]["cy"]
    tx, ty = tgt["rim"]["cx"], tgt["rim"]["cy"]

    def frame(deg: float):
        r = math.radians(deg)
        u = (math.cos(r), math.sin(r))  # sumbu gelas, bibir ke dasar
        v = (-u[1], u[0])  # arah bibir
        return u, v

    us, vs = frame(src["axisDeg"])
    ut, vt = frame(tgt["axisDeg"])
    # Peta balik p = c_src + Us S^-1 Ut^T (p' - t), Us = [v u] kolom.
    def inv(i: int, j: int) -> float:
        return vs[i] * vt[j] / sw + us[i] * ut[j] / sl

    ia, ib, id_, ie = inv(0, 0), inv(0, 1), inv(1, 0), inv(1, 1)
    coeffs = (ia, ib, sx - ia * tx - ib * ty, id_, ie, sy - id_ * tx - ie * ty)
    rot = math.radians(tgt["axisDeg"] - src["axisDeg"])
    s = sl
    out = img.transform((W, H), Image.AFFINE, coeffs, resample=Image.BICUBIC)
    dout = dep.transform((W, H), Image.AFFINE, coeffs, resample=Image.BILINEAR)
    Path(a.out).parent.mkdir(parents=True, exist_ok=True)
    out.save(a.out)
    dout.save(a.out_depth)

    fit = dict(src)
    fit["rim"] = {"cx": tx, "cy": ty, "a": round(src["rim"]["a"] * sw, 1), "b": round(src["rim"]["b"] * sw, 1)}
    fit["axisDeg"] = tgt["axisDeg"]
    fit["length"] = tgt["length"]
    fit_out = Path(a.out).with_name(Path(a.fit).stem + "-aligned.json")
    fit_out.write_text(json.dumps(fit, indent=2) + "\n", encoding="utf-8")
    da = abs(fit["rim"]["a"] - tgt["rim"]["a"]) / tgt["rim"]["a"]
    print(a.out, a.out_depth, fit_out, f"rot {math.degrees(rot):+.2f} deg, skala panjang {sl:.4f} lebar {sw:.4f}, selisih jari-jari bibir {da * 100:.2f} %")


# ------------------------------------------------------------------ gold


def cmd_gold(a: argparse.Namespace) -> None:
    base = np.asarray(Image.open(a.input).convert("RGBA")).astype(np.float32) / 255
    m = np.asarray(Image.open(a.ink_mask).convert("L")).astype(np.float32) / 255
    ys, xs = np.nonzero(m > 0.02)
    if len(xs) == 0:
        raise SystemExit("topeng tinta kosong")
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    mm = m[y0:y1, x0:x1]
    gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
    # Cahaya dari kiri atas (lightDeg di layar): proyeksi ke arah cahaya, 0 gelap .. 1 terang.
    ang = math.radians(a.light_deg)
    lx, ly = math.cos(ang), math.sin(ang)
    proj = (gx - x0) * -lx + (gy - y0) * -ly
    proj = (proj - proj.min()) / max(1e-3, proj.max() - proj.min())
    band = 0.5 + 0.5 * np.sin(proj * math.pi * 2.6 + 0.4)
    t = np.clip(0.18 + 0.62 * proj * 0.6 + 0.4 * band * 0.5, 0, 1)
    dark, light = _hex("#8A6C10"), _hex("#F6DC7A")
    col = dark[None, None, :] * (1 - t[..., None]) + light[None, None, :] * t[..., None]
    # Kilau tipis di tepi atas huruf: tinta yang tidak bertinta di atasnya.
    shifted = np.zeros_like(mm)
    shifted[3:] = mm[:-3]
    rim = np.clip(mm - shifted, 0, 1)
    rim = _gauss(rim, 0.8)
    col = np.clip(col + rim[..., None] * 0.35, 0, 1)
    orig = base[y0:y1, x0:x1, :3]
    L = 0.2126 * orig[..., 0] + 0.7152 * orig[..., 1] + 0.0722 * orig[..., 2]
    col = np.clip(col + (np.maximum(0, L - 0.82) * 1.2)[..., None], 0, 1)
    k = (mm * a.opacity)[..., None]
    base[y0:y1, x0:x1, :3] = orig * (1 - k) + col * k
    out = Image.fromarray((np.clip(base, 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    out.save(a.out)
    print(a.out, out.size)


# ------------------------------------------------------------------ aliran cipratan


def _flow(color: Image.Image, fit_path: str, box: tuple, reverse: bool, debug: str | None):
    """Peta aliran cipratan (pola cangkir_assets.py data, §4.4 pembuka cangkir).

    Topeng cairan = alfa di luar badan gelas yang dilebarkan: cipratan susu dan matcha bersaturasi rendah,
    jadi topeng warna kopi milik beranda tidak menangkapnya. Benih = cairan yang menyentuh badan; aliran
    menjauh dari gelas (cipratan) atau menuju gelas (`reverse`, tuangan).
    """
    cw, ch = color.size
    s = 384 / max(cw, ch)
    ww, wh = max(1, round(cw * s)), max(1, round(ch * s))
    small = color.resize((ww, wh), Image.LANCZOS)
    al = np.asarray(small.getchannel("A")).astype(np.float32) / 255
    fit = Fit(fit_path, scale=s, ox=box[0], oy=box[1])
    body = _dilate(fit.body_mask(ww, wh), 6)
    # Es batu yang menyembul di atas bibir bukan cipratan: pita di atas bibir selebar bibir ikut "badan".
    f = _load_fit(fit_path)
    th = math.radians(f["axisDeg"])
    ux, uy = math.cos(th), math.sin(th)
    yy, xx = np.mgrid[0:wh, 0:ww].astype(np.float32)
    rx = (xx + 0.5) / s + box[0] - f["rim"]["cx"]
    ry = (yy + 0.5) / s + box[1] - f["rim"]["cy"]
    along = rx * ux + ry * uy
    across = rx * -uy + ry * ux
    ice = (along > -0.22 * f["length"]) & (along < 0) & (np.abs(across) < f["rim"]["a"] * 0.92)
    body = body | ice
    liq = _erode(_dilate((al > 0.5) & ~body, 2), 3)
    seed = liq & _dilate(body, 4)
    dist = _geodesic(liq, seed)
    reached = dist < 1e8
    dmax = float(dist[reached].max()) if reached.any() else 1.0
    dn = np.where(reached, dist / max(1.0, dmax), 1.0).astype(np.float32)
    detached = liq & ~reached
    # Badan diisi 0 (jarak benih), bukan 1: kalau 1, gradien di tepi badan berbalik menuju gelas.
    g = _gauss(np.where(liq, dn, np.where(_dilate(body, 2), 0.0, 1.0)), 2)
    gy, gx = np.gradient(g)
    n = np.hypot(gx, gy) + 1e-8
    sign = -1.0 if reverse else 1.0
    fx = _gauss(np.where(liq & reached, sign * gx / n, 0), 3)
    fy = _gauss(np.where(liq & reached, sign * gy / n, 0), 3)
    n = np.hypot(fx, fy) + 1e-8
    fx = np.where(liq, fx / n, 0)
    fy = np.where(liq, fy / n, 0)
    soft = np.clip(_gauss(liq.astype(np.float32), 1.5), 0, 1)
    weight = np.zeros_like(dn)
    weight[liq & reached] = 1.0
    weight[detached] = 0.6
    weight *= soft
    ds = 512 / max(cw, ch)
    dw, dh = max(1, round(cw * ds)), max(1, round(ch * ds))
    R = _resize_f(0.5 + 0.5 * fx, (dw, dh))
    G = _resize_f(0.5 + 0.5 * fy, (dw, dh))
    B = _resize_f(np.where(liq, dn, 0), (dw, dh))
    A = _resize_f(weight, (dw, dh))
    data = Image.fromarray((np.clip(np.stack([R, G, B, A], -1), 0, 1) * 255 + 0.5).astype(np.uint8), "RGBA")
    # Titik ujung: ujung jauh cipratan; untuk tuangan, mahkota di dekat bibir.
    tipmask = ((B < 0.15) if reverse else (B > 0.82)) & (A > 0.5)
    cand = list(zip(*np.nonzero(tipmask)))
    random.Random(7).shuffle(cand)
    tips: list[tuple[int, int]] = []
    for spacing in (12, 8, 5, 3, 0):
        for y, x in cand:
            if len(tips) >= 32:
                break
            if all((x - tx) ** 2 + (y - ty) ** 2 >= spacing * spacing for ty, tx in tips):
                tips.append((y, x))
        if len(tips) >= 32:
            break
    while tips and len(tips) < 32:
        tips.append(tips[len(tips) % len(tips)])
    tip_json = [
        [round((x + 0.5) / dw, 4), round((y + 0.5) / dh, 4), round(float(R[y, x] * 2 - 1), 3), round(float(G[y, x] * 2 - 1), 3)]
        for y, x in tips
    ]
    if debug:
        ang = (np.arctan2(fy, fx) / (2 * np.pi)) % 1
        hsvf = np.stack([ang * 255, np.where(liq, 255, 0), np.where(liq, 255, 40)], -1).astype(np.uint8)
        panels = [
            small.convert("RGB"),
            Image.fromarray((np.clip(soft, 0, 1) * 255).astype(np.uint8)).convert("RGB"),
            Image.fromarray(hsvf, "HSV").convert("RGB"),
            Image.fromarray((np.where(liq, dn, 0) * 255).astype(np.uint8)).convert("RGB"),
        ]
        sheet = Image.new("RGB", (ww * 4 + 30, wh), (40, 40, 40))
        for i, pnl in enumerate(panels):
            sheet.paste(pnl, (i * (ww + 10), 0))
        Path(debug).parent.mkdir(parents=True, exist_ok=True)
        sheet.save(debug)
    return data, tip_json


# ------------------------------------------------------------------ web


def _depth_norm(dep: np.ndarray, alpha: np.ndarray) -> np.ndarray:
    d = dep * alpha
    inside = alpha > 0.5
    if inside.any():
        lo, hi = np.percentile(d[inside], [2, 98])
        d = np.clip((d - lo) / max(1e-3, hi - lo), 0, 1) * alpha
    return np.clip(_gauss(d, 1.5), 0, 1)


def _resize_long(img: Image.Image, long: int) -> Image.Image:
    s = long / max(img.size)
    return img.resize((max(1, round(img.size[0] * s)), max(1, round(img.size[1] * s))), Image.LANCZOS)


def cmd_web(a: argparse.Namespace) -> None:
    names = a.names.split(",")
    root = Path(a.dir)
    out = Path(a.out)
    colors, depths = {}, {}
    for n in names:
        colors[n] = Image.open(root / n / a.color.format(n=n)).convert("RGBA")
        depths[n] = Image.open(root / n / f"{n}-depth-aligned.png").convert("L").resize(colors[n].size, Image.BILINEAR)
    W, H = colors[names[0]].size
    # Satu kotak bersama: gabungan alfa ketiganya, plus margin, dibuat kotak bujur sangkar-ish tidak perlu.
    boxes = [c.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox() for c in colors.values()]
    m = a.margin
    box = (
        max(0, min(b[0] for b in boxes) - m),
        max(0, min(b[1] for b in boxes) - m),
        min(W, max(b[2] for b in boxes) + m),
        min(H, max(b[3] for b in boxes) + m),
    )
    bw, bh = box[2] - box[0], box[3] - box[1]
    fit = _load_fit(a.fit)
    meta = {
        "crop": list(box),
        "aspect": round(bw / bh, 5),
        "rim": {
            "cx": round((fit["rim"]["cx"] - box[0]) / bw, 5),
            "cy": round((fit["rim"]["cy"] - box[1]) / bh, 5),
            "a": round(fit["rim"]["a"] / bw, 5),
            "b": round(fit["rim"]["b"] / bh, 5),
        },
        "axisDeg": fit["axisDeg"],
        "height": round(fit["length"] / bh, 5),
        "taper": fit.get("taper", 1),
        "sizes": {},
        "tips": {},
    }
    reverse = set(filter(None, (a.reverse or "").split(",")))
    for n in names:
        c = colors[n].crop(box)
        alpha = np.asarray(c.getchannel("A")).astype(np.float32) / 255
        for long, q in ((2000, 90), (1200, 88)):
            img = _resize_long(c, long)
            _save_webp(img, out / f"{n}-{long}.webp", q)
            meta["sizes"][str(long)] = list(img.size)
        dep = np.asarray(depths[n].crop(box)).astype(np.float32) / 255
        d = _depth_norm(dep, alpha)
        dimg = _resize_long(Image.fromarray((d * 255 + 0.5).astype(np.uint8), "L"), 1024)
        _save_webp(dimg.convert("RGB"), out / f"{n}-depth.webp", 92)
        th = _resize_long(c, a.thumb)
        cell = Image.new("RGBA", (a.thumb, a.thumb), (0, 0, 0, 0))
        cell.alpha_composite(th, ((a.thumb - th.size[0]) // 2, (a.thumb - th.size[1]) // 2))
        _save_webp(cell, out / f"{n}-thumb.webp", 88)
        data, tips = _flow(c, a.fit, box, n in reverse, f".screenshots/best-{n}-flow.png")
        data.save(out / f"{n}-data.png", optimize=True)
        meta["tips"][n] = tips
        print(out / f"{n}-data.png", data.size, f"{len(tips)} ujung")
    (out / "best.json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    print(out / "best.json", meta["crop"], meta["aspect"])


# ------------------------------------------------------------------ ice

ICE_CELL = 256
ICE_LONG = 200
ICE_BLURS = [0, 6]


def cmd_ice(a: argparse.Namespace) -> None:
    files = sorted(Path(a.input).glob("es-*-cut.png"))[:4]
    if len(files) < 4:
        raise SystemExit(f"butuh 4 potongan es-*-cut.png, ada {len(files)}")
    atlas = np.zeros((ICE_CELL * len(ICE_BLURS), ICE_CELL * 4, 4), dtype=np.float32)
    for c, f in enumerate(files):
        ice = _rotate_upright(_trim_alpha(Image.open(f).convert("RGBA")))
        ice = _resize_long(ice, ICE_LONG)
        cell = Image.new("RGBA", (ICE_CELL, ICE_CELL), (0, 0, 0, 0))
        cell.alpha_composite(ice, ((ICE_CELL - ice.size[0]) // 2, (ICE_CELL - ice.size[1]) // 2))
        base = np.asarray(cell).astype(np.float32) / 255
        for r, sigma in enumerate(ICE_BLURS):
            atlas[r * ICE_CELL : (r + 1) * ICE_CELL, c * ICE_CELL : (c + 1) * ICE_CELL] = _blur_premult(base, sigma)
    img = Image.fromarray((atlas * 255 + 0.5).astype(np.uint8), "RGBA")
    out = Path(a.out)
    _save_webp(img, out, 90)
    # Ukuran atlas dicatat di samping mentahnya, bukan di public/ (kode memakai konstanta, tidak membacanya).
    (Path(a.input) / "es-atlas.json").write_text(
        json.dumps({"cols": 4, "rows": len(ICE_BLURS), "cell": ICE_CELL, "blur": ICE_BLURS}, indent=2) + "\n", encoding="utf-8"
    )


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("align")
    p.add_argument("--in", dest="input", required=True)
    p.add_argument("--depth", required=True)
    p.add_argument("--fit", required=True)
    p.add_argument("--target", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--out-depth", dest="out_depth", required=True)
    p.add_argument("--stretch", action="store_true", help="samakan lebar bibir dan panjang gelas terpisah")
    p = sub.add_parser("gold")
    p.add_argument("--in", dest="input", required=True)
    p.add_argument("--ink-mask", dest="ink_mask", required=True)
    p.add_argument("--out", required=True)
    p.add_argument("--light-deg", dest="light_deg", type=float, default=-35)
    p.add_argument("--opacity", type=float, default=0.96)
    p = sub.add_parser("web")
    p.add_argument("--names", required=True)
    p.add_argument("--dir", required=True)
    p.add_argument("--color", default="{n}-logo.png", help="nama berkas warna per minuman, {n} = nama")
    p.add_argument("--fit", required=True, help="fit-aligned.json (sama untuk ketiganya)")
    p.add_argument("--out", required=True)
    p.add_argument("--margin", type=int, default=32)
    p.add_argument("--thumb", type=int, default=160)
    p.add_argument("--reverse", help="nama minuman berpola tuangan (aliran menuju gelas), dipisah koma")
    p = sub.add_parser("ice")
    p.add_argument("--in", dest="input", required=True)
    p.add_argument("--out", required=True)
    a = ap.parse_args()
    {"align": cmd_align, "gold": cmd_gold, "web": cmd_web, "ice": cmd_ice}[a.cmd](a)


if __name__ == "__main__":
    main()
