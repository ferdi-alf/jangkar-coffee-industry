"""Mengubah still Blender jadi aset web untuk slice arah desain (tahap 5).

- Still terang: dipotong persegi di sekitar subjek (dari kanal alfa), lalu titik bagian mesin dipetakan
  ulang ke potongan itu dan ditulis sebagai modul TypeScript untuk label anotasi arah A.
- Still gelap: TIDAK dipotong, karena bingkainya harus sama dengan kamera 3D arah B (poster = bidikan
  pembuka kanvas). Hanya diperkecil.

Jalankan dengan Python lingkungan image tools workbench (Pillow), dari akar proyek:
    ~/Tools/workbench-ai/py/Scripts/python.exe -I tools/blender/export_stills.py [light|dark|grinder|final|hubdepth]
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


BLENDER = r"C:\Users\User\Tools\blender\blender-5.2.3-windows-x64\blender.exe"  # docs/design/asset-tools.json
# Potongan stasiun peta jalur di still 3600 px: dulu `extract 210,70,420x400` dari versi 800 px, dikali 4,5.
HUB_BOX = (945, 315, 945 + 1890, 315 + 1800)


def push_pull(value, known):
    """Mengisi piksel tanpa nilai dengan rerata berbobot tetangga yang punya nilai, dari kasar ke halus.
    Dipakai supaya kedalaman di luar mesin adalah tepi yang direntang, bukan hitam."""
    import numpy as np

    if known.all() or value.shape[0] < 2 or value.shape[1] < 2:
        return np.where(known, value, value[known].mean() if known.any() else 0)
    h, w = value.shape
    ph, pw = h + h % 2, w + w % 2
    v = np.pad(value * known, ((0, ph - h), (0, pw - w)))
    k = np.pad(known.astype(np.float32), ((0, ph - h), (0, pw - w)))
    vs = v.reshape(ph // 2, 2, pw // 2, 2).sum(axis=(1, 3))
    ks = k.reshape(ph // 2, 2, pw // 2, 2).sum(axis=(1, 3))
    coarse = push_pull(np.where(ks > 0, vs / np.maximum(ks, 1e-6), 0), ks > 0)
    up = np.repeat(np.repeat(coarse, 2, axis=0), 2, axis=1)[:h, :w]
    return np.where(known, value, up)


def box_blur(img, r, passes=3):
    """Tiga kali blur kotak berjari-jari r, mendekati gauss, untuk larik float tanpa scipy."""
    import numpy as np

    out = img
    for _ in range(passes):
        for axis in (0, 1):
            pad = [(0, 0), (0, 0)]
            pad[axis] = (r + 1, r)
            c = np.cumsum(np.pad(out, pad, mode="edge"), axis=axis)
            hi = np.take(c, range(2 * r + 1, c.shape[axis]), axis=axis)
            lo = np.take(c, range(0, c.shape[axis] - 2 * r - 1), axis=axis)
            out = (hi - lo) / (2 * r + 1)
    return out


def hubdepth():
    """Mesin 2.5D stasiun peta jalur (E2c tahap 4): still warna dan peta kedalaman dengan potongan yang sama.
    Kedalaman dirender Blender di GPU oleh hub_depth.py (kamera dan resolusi roaster-final.blend), lalu:
    dinormalkan di dalam topeng badan mesin (putih = dekat), dihaluskan, dan di luar topeng diisi tepi yang
    direntang. Keluaran: roaster-hub-1400.webp (kanvas), roaster-hub-depth.webp (700 px), roaster-hub.webp
    (poster 840 px)."""
    import subprocess

    import numpy as np
    from PIL import ImageFilter

    raw = os.path.join(ROOT, "tools", "assets-raw", "hub")
    os.makedirs(raw, exist_ok=True)
    depth_png = os.path.join(raw, "roaster-depth.png")
    subprocess.run(
        [BLENDER, "-b", os.path.join(ROOT, "tools", "blender", "out", "roaster-final.blend"),
         "--python", os.path.join(ROOT, "tools", "blender", "hub_depth.py"), "--", depth_png],
        check=True, stdout=subprocess.DEVNULL,
    )
    color = Image.open(os.path.join(ASSETS, "roaster-final.png")).convert("RGBA").crop(HUB_BOX)
    depth = np.asarray(Image.open(depth_png).crop(HUB_BOX)).astype(np.float32) / 65535.0
    alpha = np.asarray(color.getchannel("A")).astype(np.float32) / 255.0
    body = alpha > 0.85  # badan mesin yang padat; bayangan kontak dan tepi halus tidak masuk
    lo, hi = np.percentile(depth[body], [0.5, 99.5])
    norm = np.clip((depth - lo) / (hi - lo), 0, 1)
    # Isian kasar push-pull berpetak; di luar badan diganti versi yang sangat halus, lalu tepi dicampur
    # lembut supaya tidak ada tangga di batas topeng.
    rough = push_pull(norm, body)
    smooth = box_blur(rough, 24)
    inside = box_blur(body.astype(np.float32), 3)
    filled = rough * inside + smooth * (1 - inside)
    filled = np.where(body, norm, filled)
    kopi = os.path.join(ROOT, "apps", "web", "public", "kopi")
    ratio = color.height / color.width
    dimg = Image.fromarray((filled * 255).round().astype(np.uint8), "L")
    dimg = dimg.resize((700, round(700 * ratio)), Image.LANCZOS).filter(ImageFilter.GaussianBlur(2))
    dimg.convert("RGB").save(os.path.join(kopi, "roaster-hub-depth.webp"), "WEBP", quality=90, method=6)
    color.resize((1400, round(1400 * ratio)), Image.LANCZOS).save(
        os.path.join(kopi, "roaster-hub-1400.webp"), "WEBP", quality=82, method=6)
    color.resize((840, round(840 * ratio)), Image.LANCZOS).save(
        os.path.join(kopi, "roaster-hub.webp"), "WEBP", quality=82, method=6)
    out = {n: os.path.getsize(os.path.join(kopi, n)) // 1024 for n in ("roaster-hub-1400.webp", "roaster-hub-depth.webp", "roaster-hub.webp")}
    return {"box": HUB_BOX, "range": (round(float(lo), 4), round(float(hi), 4)), "KB": out}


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
    if "hubdepth" in which:
        print("hubdepth", hubdepth())
    for name in ("roaster-34.webp", "roaster-dark.webp", "roaster.glb", "grinder-kanan.webp"):
        path = os.path.join(PUBLIC, name)
        if os.path.exists(path):
            print(name, os.path.getsize(path) // 1024, "KB")
    sys.exit(0)
