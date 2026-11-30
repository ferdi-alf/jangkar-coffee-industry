"""Mengubah still Blender jadi aset web untuk slice arah desain (tahap 5).

- Still terang: dipotong persegi di sekitar subjek (dari kanal alfa), lalu titik bagian mesin dipetakan
  ulang ke potongan itu dan ditulis sebagai modul TypeScript untuk label anotasi arah A.
- Still gelap: TIDAK dipotong, karena bingkainya harus sama dengan kamera 3D arah B (poster = bidikan
  pembuka kanvas). Hanya diperkecil.

Jalankan dengan Python lingkungan image tools workbench (Pillow), dari akar proyek:
    ~/Tools/workbench-ai/py/python.exe -I tools/blender/export_stills.py
"""
import json
import os
import sys

from PIL import Image

ROOT = os.getcwd()
ASSETS = os.path.join(ROOT, "docs", "design", "assets")
PUBLIC = os.path.join(ROOT, "apps", "web", "public", "arah")
OUT_TS = os.path.join(ROOT, "apps", "web", "modules", "arah", "shared", "roaster-points.ts")
SIZE = 1600


def fade_edges(img, band=0.07):
    """Memudarkan alfa di tepi potongan, supaya bayangan lantai yang terpotong tidak berakhir sebagai garis keras."""
    import numpy as np

    arr = np.asarray(img).astype(np.float32)
    n = arr.shape[0]
    ramp = np.clip(np.minimum(np.arange(n), np.arange(n)[::-1]) / (n * band), 0, 1)
    ramp = ramp * ramp * (3 - 2 * ramp)
    arr[..., 3] *= np.outer(ramp, ramp)
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def light():
    img = Image.open(os.path.join(ASSETS, "roaster-34-raw.png")).convert("RGBA")
    w, h = img.size
    # Batas dihitung dari badan mesin yang padat (alfa > 220), bukan dari bayangan lantai yang melebar.
    box = img.getchannel("A").point(lambda a: 255 if a > 220 else 0).getbbox()
    x0, y0, x1, y1 = box
    side = int(max(x1 - x0, y1 - y0) * 1.1)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    left, top = int(cx - side / 2), int(cy - side / 2)
    crop = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    crop.paste(img.crop((max(0, left), max(0, top), min(w, left + side), min(h, top + side))), (max(0, -left), max(0, -top)))
    crop = fade_edges(crop, 0.24)
    crop.resize((SIZE, SIZE), Image.LANCZOS).save(os.path.join(PUBLIC, "roaster-34.webp"), "WEBP", quality=88, method=6)
    pts = json.load(open(os.path.join(ASSETS, "roaster-34.points.json"), encoding="utf-8"))["points"]
    mapped = {k: {"x": round((v["x"] * w - left) / side, 4), "y": round((v["y"] * h - top) / side, 4)} for k, v in pts.items()}
    lines = [
        "/**",
        " * Posisi bagian mesin pada still terang `public/arah/roaster-34.webp`, 0..1 dari kiri atas.",
        " * DIHASILKAN tools/blender/export_stills.py dari proyeksi kamera Blender; jangan disunting tangan.",
        " */",
        "export const ROASTER_LIGHT = " + json.dumps(mapped, indent=2) + " as const;",
        "",
        "export type PointName = keyof typeof ROASTER_LIGHT;",
        "",
    ]
    open(OUT_TS, "w", encoding="utf-8").write("\n".join(lines))
    return box, side


def dark():
    img = Image.open(os.path.join(ASSETS, "roaster-dark-raw.png")).convert("RGBA")
    img = fade_edges(img, 0.24)  # bayangan lantai tidak berakhir sebagai tepi persegi
    img.resize((SIZE, SIZE), Image.LANCZOS).save(os.path.join(PUBLIC, "roaster-dark.webp"), "WEBP", quality=88, method=6)


if __name__ == "__main__":
    which = sys.argv[1:] or ["light", "dark"]
    if "light" in which:
        print("terang", light())
    if "dark" in which:
        dark()
    for name in ("roaster-34.webp", "roaster-dark.webp", "roaster.glb"):
        path = os.path.join(PUBLIC, name)
        if os.path.exists(path):
            print(name, os.path.getsize(path) // 1024, "KB")
    sys.exit(0)
