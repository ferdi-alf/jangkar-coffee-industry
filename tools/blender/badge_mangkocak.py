# SPDX-License-Identifier: MIT
"""Tekstur lencana segitiga pada rumah motor grinder Jangkar, digambar ulang dari foto Ferdi
(jangkar-roaster-grinder/grinder, 2026-11-26 dan catatan 2026-11-30): segitiga perak dengan gambar
gunung abu-abu dan tulisan MANGKOCAK di bagian bawah. Ini merek pabrikan grinder yang memang tertempel
di mesin milik Jangkar; ditiru karena Ferdi meminta mesinnya tampil sesuai aslinya.

Jalankan dengan Python lingkungan image tools workbench (Pillow), dari akar proyek:
    ~/Tools/workbench-ai/py/python.exe -I tools/blender/badge_mangkocak.py
Keluaran: tools/blender/textures/mangkocak-badge.png (persegi, segitiga mengisi bingkai, alfa di luar segitiga).
"""
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.getcwd()
OUT = os.path.join(ROOT, "tools", "blender", "textures", "mangkocak-badge.png")
N = 1024


def font(size):
    for name in ("arialbd.ttf", "segoeuib.ttf", "DejaVuSans-Bold.ttf"):
        for folder in (r"C:\Windows\Fonts", "/usr/share/fonts/truetype/dejavu"):
            path = os.path.join(folder, name)
            if os.path.exists(path):
                return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def main():
    img = Image.new("RGBA", (N, N), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    # Segitiga sama sisi menunjuk ke atas; sudutnya sedikit membulat seperti pelat cetak.
    m = 36
    top, left, right = (N / 2, m), (m, N - m - 40), (N - m, N - m - 40)
    d.polygon([top, left, right], fill=(222, 223, 221, 255))
    # Tepi tipis lebih gelap, lalu bidang dalam yang sedikit lebih terang.
    inner = 26
    d.polygon([top, left, right], outline=(150, 152, 150, 255), width=6)
    t2 = (N / 2, m + inner * 2)
    l2 = (m + inner * 1.7, N - m - 40 - inner)
    r2 = (N - m - inner * 1.7, N - m - 40 - inner)
    d.polygon([t2, l2, r2], fill=(236, 237, 235, 255))
    # Gunung: dua puncak abu-abu, yang tinggi di tengah dengan lereng terang, berhenti di atas tulisan.
    base_y = N - 300
    d.polygon([(250, base_y), (512, 250), (600, 360), (660, 300), (800, base_y)], fill=(128, 131, 132, 255))
    d.polygon([(512, 250), (560, 330), (530, 360), (505, 330), (470, 380), (440, 360)], fill=(246, 246, 244, 255))
    d.polygon([(250, base_y), (512, 250), (420, base_y)], fill=(104, 107, 108, 255))
    d.rectangle([(240, base_y), (810, base_y + 10)], fill=(150, 152, 150, 255))
    # Tulisan merek di bawah gunung.
    f = font(96)
    text = "MANGKOCAK"
    w = d.textlength(text, font=f)
    d.text(((N - w) / 2, base_y + 40), text, font=f, fill=(70, 72, 74, 255))
    img = img.filter(ImageFilter.SMOOTH)
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    img.save(OUT)
    print(OUT, os.path.getsize(OUT) // 1024, "KB")


if __name__ == "__main__":
    main()
