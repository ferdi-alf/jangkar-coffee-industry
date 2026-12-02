"""Pascaproses aset revisi beranda (docs/design/revisi-beranda.md §9.3).

Subperintah:
  atlas   potongan biji (12 PNG alfa) jadi atlas WebP 512 x 384 plus .json
  anchor  titik lambang Jangkar dari alfa logo, Float32 x, y, z per titik plus .json
  steam   foto uap di latar hitam jadi RGBA putih hangat dengan alfa dari luminansi
  webp    ubah ukuran (lebar) dan simpan WebP, alfa dipertahankan
  scatter sebaran biji dari satu baris atlas
  sheet   lembar kontak: semua gambar di satu folder dalam baris setinggi --row px

Hanya Pillow dan numpy.
"""

from __future__ import annotations

import argparse
import json
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROWS = ["hijau", "sedang", "gelap"]
CELL = 128
BEAN_MAX = 120


def _save_webp(img: Image.Image, out: Path, quality: int) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, "WEBP", quality=quality, method=6, alpha_quality=100)
    print(f"{out} {img.size[0]}x{img.size[1]} {out.stat().st_size} B")


def _trim_alpha(img: Image.Image) -> Image.Image:
    box = img.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    return img.crop(box) if box else img


def cmd_atlas(a: argparse.Namespace) -> None:
    src = Path(a.input)
    atlas = Image.new("RGBA", (CELL * 4, CELL * len(ROWS)), (0, 0, 0, 0))
    for r, name in enumerate(ROWS):
        for c in range(4):
            p = src / f"biji-{name}-{c + 1}.png"
            bean = _trim_alpha(Image.open(p).convert("RGBA"))
            s = BEAN_MAX / max(bean.size)
            bean = bean.resize((max(1, round(bean.size[0] * s)), max(1, round(bean.size[1] * s))), Image.LANCZOS)
            x = c * CELL + (CELL - bean.size[0]) // 2
            y = r * CELL + (CELL - bean.size[1]) // 2
            atlas.alpha_composite(bean, (x, y))
    out = Path(a.out)
    _save_webp(atlas, out, 90)
    meta = {"cols": 4, "rows": len(ROWS), "cell": CELL, "rowNames": ROWS}
    out.with_suffix(".json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")


def _dilate(mask: np.ndarray, px: int) -> np.ndarray:
    img = Image.fromarray((mask * 255).astype(np.uint8))
    return np.array(img.filter(ImageFilter.MaxFilter(px * 2 + 1))) > 127


def _erode(mask: np.ndarray, px: int) -> np.ndarray:
    img = Image.fromarray((mask * 255).astype(np.uint8))
    return np.array(img.filter(ImageFilter.MinFilter(px * 2 + 1))) > 127


def cmd_anchor(a: argparse.Namespace) -> None:
    img = Image.open(a.input).convert("RGBA")
    alpha = np.array(img.getchannel("A"))
    mask = alpha > 128
    if mask.all():
        raise SystemExit("logo tidak punya alfa yang berguna (semua opak)")
    mask = _dilate(mask, 1)
    inner = _erode(mask, 3)
    rng = random.Random(a.seed)
    area = int(mask.sum())
    cell = math.sqrt(area / a.count)
    h, w = mask.shape
    pts: list[tuple[float, float]] = []
    while True:
        pts = []
        y = 0.0
        while y < h:
            x = 0.0
            while x < w:
                px = x + rng.random() * cell
                py = y + rng.random() * cell
                ix, iy = int(px), int(py)
                if ix < w and iy < h and mask[iy, ix]:
                    pts.append((px, py))
                x += cell
            y += cell
        if len(pts) >= a.count:
            break
        cell *= 0.97
    rng.shuffle(pts)
    pts = pts[: a.count]
    ys, xs = np.nonzero(mask)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    cx, cy, H = (x0 + x1) / 2, (y0 + y1) / 2, float(y1 - y0)
    data = np.zeros((a.count, 3), dtype="<f4")
    for i, (px, py) in enumerate(pts):
        z = (rng.random() - 0.5) * 0.05
        if inner[int(py), int(px)]:
            z += (rng.random() - 0.5) * 0.05
        data[i] = ((px - cx) / H, -(py - cy) / H, z)
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    data.tofile(out)
    meta = {"count": a.count, "aspect": round(float(x1 - x0) / H, 4), "seed": a.seed, "source": Path(a.input).name}
    out.with_suffix(".json").write_text(json.dumps(meta, indent=2) + "\n", encoding="utf-8")
    print(f"{out} {a.count} titik, aspek {meta['aspect']}, sel {cell:.2f} px")


def cmd_steam(a: argparse.Namespace) -> None:
    img = Image.open(a.input).convert("RGB")
    if a.height and img.size[1] > a.height:
        s = a.height / img.size[1]
        img = img.resize((round(img.size[0] * s), a.height), Image.LANCZOS)
    lum = np.asarray(img.convert("L"), dtype=np.float32) / 255.0
    alpha = np.power(lum, 1.2) * 255.0
    alpha[alpha < 12] = 0
    rgba = np.zeros((*lum.shape, 4), dtype=np.uint8)
    rgba[..., 0], rgba[..., 1], rgba[..., 2] = 250, 246, 240
    rgba[..., 3] = alpha.astype(np.uint8)
    _save_webp(Image.fromarray(rgba, "RGBA"), Path(a.out), 85)


def cmd_webp(a: argparse.Namespace) -> None:
    img = Image.open(a.input)
    img = img.convert("RGBA") if "A" in img.getbands() else img.convert("RGB")
    if a.width and img.size[0] > a.width:
        s = a.width / img.size[0]
        img = img.resize((a.width, round(img.size[1] * s)), Image.LANCZOS)
    _save_webp(img, Path(a.out), a.quality)


def cmd_scatter(a: argparse.Namespace) -> None:
    atlas = Image.open(a.atlas).convert("RGBA")
    w, h = (int(v) for v in a.size.split("x"))
    rng = random.Random(a.seed)
    out = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    bean_px = int(min(w, h) * 0.42)
    # Titik pusat berkelompok longgar supaya biji saling menumpuk sedikit.
    for i in range(a.count):
        pose = rng.randrange(4)
        cell = atlas.crop((pose * CELL, a.row * CELL, (pose + 1) * CELL, (a.row + 1) * CELL))
        cell = _trim_alpha(cell)
        s = bean_px * (0.85 + rng.random() * 0.25) / max(cell.size)
        cell = cell.resize((max(1, round(cell.size[0] * s)), max(1, round(cell.size[1] * s))), Image.LANCZOS)
        cell = cell.rotate(rng.uniform(0, 360), resample=Image.BICUBIC, expand=True)
        ang = i / a.count * math.tau + rng.uniform(-0.4, 0.4)
        rad = rng.uniform(0.12, 0.3)
        cx = w / 2 + math.cos(ang) * rad * w
        cy = h / 2 + math.sin(ang) * rad * h
        x = int(min(max(cx - cell.size[0] / 2, 0), w - cell.size[0]))
        y = int(min(max(cy - cell.size[1] / 2, 0), h - cell.size[1]))
        out.alpha_composite(cell, (x, y))
    _save_webp(out, Path(a.out), 88)


def cmd_sheet(a: argparse.Namespace) -> None:
    files = sorted(p for p in Path(a.input).iterdir() if p.suffix.lower() in {".png", ".webp", ".jpg"})
    row, label, gap, max_w = a.row, 18, 8, a.width
    tiles = []
    for p in files:
        im = Image.open(p).convert("RGBA")
        s = row / im.size[1]
        im = im.resize((max(1, round(im.size[0] * s)), row), Image.LANCZOS)
        bg = Image.new("RGBA", im.size, (200, 200, 200, 255))
        # Papan catur samar supaya alfa terlihat.
        d = ImageDraw.Draw(bg)
        for yy in range(0, im.size[1], 16):
            for xx in range(0, im.size[0], 16):
                if (xx // 16 + yy // 16) % 2:
                    d.rectangle((xx, yy, xx + 15, yy + 15), fill=(170, 170, 170, 255))
        bg.alpha_composite(im)
        tiles.append((p.name, bg))
    lines: list[list] = [[]]
    x = 0
    for name, t in tiles:
        if x + t.size[0] > max_w and lines[-1]:
            lines.append([])
            x = 0
        lines[-1].append((name, t))
        x += t.size[0] + gap
    sheet_w = max(sum(t.size[0] + gap for _, t in ln) for ln in lines)
    sheet = Image.new("RGB", (sheet_w, len(lines) * (row + label + gap)), (255, 255, 255))
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.load_default()
    y = 0
    for ln in lines:
        x = 0
        for name, t in ln:
            sheet.paste(t.convert("RGB"), (x, y))
            draw.text((x + 2, y + row + 2), name, fill=(0, 0, 0), font=font)
            x += t.size[0] + gap
        y += row + label + gap
    out = Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)
    print(f"{out} {sheet.size[0]}x{sheet.size[1]}, {len(tiles)} gambar")


def main() -> None:
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("atlas"); p.add_argument("--in", dest="input", required=True); p.add_argument("--out", required=True)
    p = sub.add_parser("anchor"); p.add_argument("--in", dest="input", required=True); p.add_argument("--out", required=True)
    p.add_argument("--count", type=int, default=6000); p.add_argument("--seed", type=int, default=999)
    p = sub.add_parser("steam"); p.add_argument("--in", dest="input", required=True); p.add_argument("--out", required=True)
    p.add_argument("--height", type=int, default=768)
    p = sub.add_parser("webp"); p.add_argument("--in", dest="input", required=True); p.add_argument("--out", required=True)
    p.add_argument("--width", type=int); p.add_argument("--quality", type=int, default=85)
    p = sub.add_parser("scatter"); p.add_argument("--atlas", required=True); p.add_argument("--row", type=int, default=0)
    p.add_argument("--count", type=int, default=7); p.add_argument("--seed", type=int, default=7)
    p.add_argument("--out", required=True); p.add_argument("--size", default="360x240")
    p = sub.add_parser("sheet"); p.add_argument("--in", dest="input", required=True); p.add_argument("--out", required=True)
    p.add_argument("--row", type=int, default=200); p.add_argument("--width", type=int, default=2400)
    a = ap.parse_args()
    {"atlas": cmd_atlas, "anchor": cmd_anchor, "steam": cmd_steam, "webp": cmd_webp, "scatter": cmd_scatter, "sheet": cmd_sheet}[a.cmd](a)


if __name__ == "__main__":
    main()
