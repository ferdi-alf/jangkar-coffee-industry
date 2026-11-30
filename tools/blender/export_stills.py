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


def grinder():
    """Still grinder untuk seksi menu arah A. Bayangan lantai dari render Cycles melebar jadi kabut abu-abu yang
    terpotong tepi persegi (keluhan Ferdi 2026-11-30, butir 6), jadi alfa bayangan dipudarkan elips di sekitar
    alas: subjek yang padat tidak disentuh, bayangan kontak di bawah alas tetap, sisanya hilang lembut."""
    import numpy as np

    img = Image.open(os.path.join(ASSETS, "grinder-raw.png")).convert("RGBA")
    arr = np.asarray(img).astype(np.float32)
    alpha = arr[..., 3]
    solid = alpha > 250
    ys, xs = np.nonzero(solid)
    bottom = ys.max()
    # Lebar alas dari baris padat terbawah.
    rows = solid[bottom - 30 : bottom + 1]
    cols = np.nonzero(rows.any(axis=0))[0]
    cx, half = (cols.min() + cols.max()) / 2, (cols.max() - cols.min()) / 2
    yy, xx = np.mgrid[0 : alpha.shape[0], 0 : alpha.shape[1]]
    d = np.sqrt(((xx - cx) / (half * 1.25)) ** 2 + ((yy - (bottom - half * 0.12)) / (half * 0.42)) ** 2)
    ramp = np.clip((1.0 - d) / 0.55, 0, 1)
    ramp = ramp * ramp * (3 - 2 * ramp)
    arr[..., 3] = np.where(solid, alpha, alpha * ramp)
    img = Image.fromarray(arr.astype(np.uint8), "RGBA")
    box = img.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
    x0, y0, x1, y1 = box
    side = int(max(x1 - x0, y1 - y0) * 1.08)
    mx, my = (x0 + x1) / 2, (y0 + y1) / 2
    left, top = int(mx - side / 2), int(my - side / 2)
    crop = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    crop.paste(img.crop((max(0, left), max(0, top), min(img.width, left + side), min(img.height, top + side))), (max(0, -left), max(0, -top)))
    # Nama baru setiap kali sudut pandang berubah: cache gambar Next dan peramban menyimpan berkas lama per URL.
    crop.resize((1200, 1200), Image.LANCZOS).save(os.path.join(PUBLIC, "grinder-kanan.webp"), "WEBP", quality=88, method=6)
    return box, side


def final():
    """Render final roaster (docs/design/assets/roaster-final.png, 3600 x 2400, transparan dengan bayangan kontak di
    kanal alfa) ditempel di ruang kosong arah A: latar --aa-void dengan kolam cahaya di belakang mesin, lalu dipotong
    rapat 3:2 di sekitar mesin dan diperkecil ke 2400 x 1600. Tidak pernah diperbesar."""
    import numpy as np
    img = Image.open(os.path.join(ASSETS, "roaster-final.png")).convert("RGBA")
    w, h = img.size
    x0, y0, x1, y1 = img.getchannel("A").point(lambda a: 255 if a > 200 else 0).getbbox()
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    ch = int((y1 - y0) * 1.32)
    cw = int(max((x1 - x0) * 1.5, ch * 1.5))
    ch = int(cw / 1.5)
    left = int(min(max(0, cx - cw / 2), w - cw))
    top = int(min(max(0, cy - ch / 2 - ch * 0.02), h - ch))
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((xx - cx) / (cw * 0.62)) ** 2 + ((yy - (cy - ch * 0.08)) / (ch * 0.62)) ** 2)
    t = np.clip(d, 0, 1)[..., None]
    t = t * t * (3 - 2 * t)
    light, void = np.array([253, 251, 247], np.float32), np.array([228, 219, 206], np.float32)
    ground = (light * (1 - t) + void * t).astype(np.uint8)
    bg = Image.fromarray(np.dstack([ground, np.full((h, w), 255, np.uint8)]), "RGBA")
    shot = Image.alpha_composite(bg, img).crop((left, top, left + cw, top + ch)).convert("RGB")
    size = (2400, 1600) if cw >= 2400 else (cw, ch)
    out = os.path.join(ASSETS, "roaster-final-studio.jpg")
    shot.resize(size, Image.LANCZOS).save(out, "JPEG", quality=92, optimize=True, progressive=True)
    return (left, top, cw, ch), size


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
    if "grinder" in which:
        print("grinder", grinder())
    if "final" in which:
        print("final", final())
    for name in ("roaster-34.webp", "roaster-dark.webp", "roaster.glb", "grinder-kanan.webp"):
        path = os.path.join(PUBLIC, name)
        if os.path.exists(path):
            print(name, os.path.getsize(path) // 1024, "KB")
    sys.exit(0)
