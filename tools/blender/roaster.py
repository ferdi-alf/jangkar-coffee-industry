# SPDX-License-Identifier: MIT
"""Mesin sangrai Jangkar di roastery Sako, dimodelkan dari 8 foto asli dan blueprint Ferdi
(jangkar-roaster-grinder/roaster/, 2026-11-26). Ukuran dalam milimeter adalah perkiraan dari foto:
merek, tipe, dan ukuran pasti mesin belum diberikan (docs/tugas-sebelum-tahap-5.md).

Dijalankan lewat runner workbench, yang menyediakan --glb, --still, dan --preview:

    node .workbench/skills/creative-mode/scripts/blender-model.mjs tools/blender/roaster.py \
        --glb apps/web/public/arah/roaster.glb --still apps/web/public/arah/roaster-34.png

Sumbu: depan mesin menghadap -Y (kamera AZIMUTH 0), X ke kanan, Z ke atas, lantai di z = 0.

Parameter tambahan (environment):
  BAKE     ukuran peta tekstur cat kerut, 0 untuk mematikan (bawaan 1024)
  POINTS   berkas JSON tempat posisi layar bagian mesin ditulis untuk still terakhir, untuk label anotasi
  SAVE_BLEND  jalur berkas .blend yang disimpan sesudah semua keluaran (tekstur dikemas di dalamnya)
  AO_DIST  jarak AO verteks dalam mm, 0 untuk mematikan (bawaan 90); AO_STRENGTH kekuatannya 0..1 (bawaan 0.6)

Sisi mesin mengikuti penamaan foto Ferdi: foto right-*.jpeg memperlihatkan sisi -X (pengukur gas, kisi udara,
panel kendali), foto left.jpeg sisi +X.
"""
import json
import math
import os
import sys

# Runner menyalin skrip ke folder sementara, jadi wb_studio dicari dari akar proyek (cwd runner).
STUDIO = os.path.join(os.getcwd(), ".workbench", "skills", "creative-mode", "scripts", "blender")
sys.path.insert(0, STUDIO)
import bpy  # noqa: E402
from mathutils import Vector  # noqa: E402

import wb_studio as wb  # noqa: E402

MM = wb.MM
BAKE = wb.param_int("BAKE", 1024)
# AO verteks (F-05 T12): jarak sinar dalam mm (0 mematikan) dan kekuatan penggelapan 0..1.
AO_DIST = wb.param_int("AO_DIST", 90)
AO_STRENGTH = float(wb.param("AO_STRENGTH", "0.6"))
# Bagian terkecil yang diberi AO, dalam mm (sisi terpanjangnya).
AO_MIN = wb.param_int("AO_MIN", 150)

# Warna diambil dari palet blueprint Ferdi dan foto: cat hitam kerut, stainless, kuningan emblem, motor biru.
BLACK = "#1b1b1c"
GOLD = "#c29a45"
BLUE = "#2459c4"


# ---------------------------------------------------------------- materials

def materials():
    m = {}
    m["black"] = wb.material("cat-hitam", "wrinkle-paint", color=BLACK, bake=BAKE or None)
    m["black-satin"] = wb.material("hitam-satin", "satin", color="#202022")
    m["steel"] = wb.material("stainless", "brushed-metal", bake=BAKE or None)
    m["steel-bright"] = wb.material("stainless-terang", "polished-steel")
    # Dinding rumah drum di foto kanan dan kiri adalah stainless poles cermin yang memantulkan ruangan.
    m["steel-mirror"] = wb.material("stainless-cermin", "polished-steel")
    bsdf = m["steel-mirror"].node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Roughness"].default_value = 0.07
    # Logam tahan panas dengan warna temper di pipa bakar bawah.
    m["heat"] = wb.material("logam-panas", "polished-steel", bake=BAKE or None, heat=True)
    m["gold"] = wb.material("kuningan", "painted-metal", color=GOLD)
    m["blue"] = wb.material("motor-biru", "painted-metal", color=BLUE)
    m["alu"] = wb.material("aluminium", "aluminium")
    m["rubber"] = wb.material("karet", "rubber")
    m["red"] = wb.material("tombol-merah", "plastic-gloss", color="#c4261d")
    m["green"] = wb.material("tombol-hijau", "plastic-gloss", color="#23873a")
    m["panel"] = wb.material("muka-panel", "plastic-matte", color="#2b2b2d")
    m["lcd"] = wb.material("layar", "screen", emission=("#8fd16a", 1.6))
    m["glass"] = wb.material("kaca-intip", "glass", color="#d9c8a0")
    m["gauge"] = wb.material("muka-pengukur", "ceramic", color="#f1efe9")
    m["hopper"] = wb.material("corong-hitam", "satin", color="#1b1f26")
    m["wood"] = wb.material("kayu", "satin", color="#6e4026")
    m["ink"] = wb.material("tinta-label", "plastic-matte", color="#1d1d1f")
    m["plastic-grey"] = wb.material("plastik-abu", "plastic-matte", color="#c9c8c2")
    m["lcd-pale"] = wb.material("layar-pucat", "screen", emission=("#b9c79a", 0.35))
    m["led-red"] = wb.material("led-merah", "screen", emission=("#ff3b24", 2.2))
    m["led-green"] = wb.material("led-hijau", "screen", emission=("#5dff6a", 1.4))
    m["orange"] = wb.material("tombol-oranye", "plastic-gloss", color="#ec6a16")
    m["perforated"] = wb.material("lantai-berlubang", "brushed-metal", image=perforation())
    return m


def perforation(size=1024, pitch=14, radius=4.2):
    """Pelat stainless berlubang di dasar bak pendingin: lubang gelap pada pola selang-seling."""
    import numpy as np

    yy, xx = np.mgrid[0:size, 0:size].astype(np.float32)
    row = np.floor(yy / (pitch * 0.866))
    cx = (xx + (row % 2) * pitch / 2) % pitch - pitch / 2
    cy = yy % (pitch * 0.866) - pitch * 0.433
    d = np.sqrt(cx * cx + cy * cy)
    hole = np.clip((radius + 0.8 - d) / 1.6, 0, 1)
    steel = np.array([0.62, 0.63, 0.65], dtype=np.float32)
    dark = np.array([0.03, 0.03, 0.035], dtype=np.float32)
    rgb = steel[None, None, :] * (1 - hole[..., None]) + dark[None, None, :] * hole[..., None]
    rgba = np.concatenate([rgb, np.ones((size, size, 1), dtype=np.float32)], axis=2)
    img = bpy.data.images.new("lubang", size, size, alpha=False)
    img.pixels.foreach_set(rgba.ravel())
    img.pack()
    return img


# ---------------------------------------------------------------- helpers

def place(obj, loc=(0, 0, 0), rot=(0, 0, 0)):
    obj.rotation_euler = tuple(math.radians(a) for a in rot)
    obj.location = tuple(v * MM for v in loc)
    wb.apply_transform(obj)
    return obj


def cylinder(name, r, h, mat, loc=(0, 0, 0), rot=(0, 0, 0), segments=64, edge=1.2):
    e = min(edge, r / 4, h / 4)
    profile = [(0, 0), (r - e, 0), (r, e), (r, h - e), (r - e, h), (0, h)]
    return place(wb.lathe(name, profile, [mat], segments=segments), loc, rot)


def ring(name, r_out, r_in, h, mat, loc=(0, 0, 0), rot=(0, 0, 0), segments=96):
    profile = [(r_in, 0), (r_out, 0), (r_out, h), (r_in, h), (r_in, 0)]
    return place(wb.lathe(name, profile, [mat], segments=segments), loc, rot)


def box(name, w, d, h, mat, loc=(0, 0, 0), rot=(0, 0, 0), radius=6, edge=2):
    obj = wb.rounded_slab(name, w, h, d, radius, edge, mat)
    return place(obj, loc, rot)


def arch(w, straight, steps=40):
    """Garis luar pelat depan mesin: alas datar, sisi tegak, puncak setengah lingkaran (dalam mm, XY)."""
    r = w / 2
    pts = [(-r, 0), (r, 0), (r, straight)]
    for s in range(1, steps):
        a = math.pi * s / steps
        pts.append((r * math.cos(a), straight + r * math.sin(a)))
    pts.append((-r, straight))
    return pts


def slab_from_outline(name, outline, thickness, mat, y_front, z_base, bevel=1.5):
    obj = wb.curve_slab(name, [outline], thickness, mat, bevel_mm=bevel)
    # curve_slab berdiri di bidang XY dan menebal ke Z; diputar supaya menghadap -Y.
    obj.rotation_euler = (math.radians(90), 0, 0)
    obj.location = (0, (y_front + thickness / 2) * MM, z_base * MM)
    wb.apply_transform(obj)
    wb.box_uv(obj)
    return obj


def torus_arc(name, R, r, start, end, mat, segments=48, ring_segments=16):
    """Busur tabung (dalam mm) di bidang XZ, sudut dalam derajat dari +X berlawanan jarum jam."""
    import bmesh

    bm = bmesh.new()
    rings = []
    for i in range(segments + 1):
        a = math.radians(start + (end - start) * i / segments)
        c = Vector((R * math.cos(a), 0, R * math.sin(a)))
        tangent = Vector((-math.sin(a), 0, math.cos(a)))
        n1 = Vector((math.cos(a), 0, math.sin(a)))
        n2 = tangent.cross(n1)
        ring_verts = []
        for j in range(ring_segments):
            b = 2 * math.pi * j / ring_segments
            p = c + (n1 * math.cos(b) + n2 * math.sin(b)) * r
            ring_verts.append(bm.verts.new(p * MM))
        rings.append(ring_verts)
    for i in range(segments):
        for j in range(ring_segments):
            k = (j + 1) % ring_segments
            bm.faces.new((rings[i][j], rings[i][k], rings[i + 1][k], rings[i + 1][j]))
    for end_ring in (rings[0], rings[-1][::-1]):
        bm.faces.new(end_ring)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    wb.smooth(mesh, angle=60)
    return wb.link(bpy.data.objects.new(name, mesh))


# ---------------------------------------------------------------- parts

def castors(m):
    parts = []
    for x in (-270, 270):
        for y in (-300, 300):
            parts.append(box("roda-dudukan", 70, 70, 14, m["steel"], (x, y, 96), radius=3, edge=1))
            parts.append(box("roda-garpu", 46, 56, 50, m["steel"], (x - 8, y, 50), radius=3, edge=1))
            parts.append(cylinder("roda", 42, 30, m["rubber"], (x - 23, y, 44), rot=(0, 90, 0), segments=40))
            parts.append(cylinder("roda-tengah", 26, 34, m["orange"], (x - 25, y, 44), rot=(0, 90, 0), segments=32))
    return parts


def side_door(m, name, y0, y1, z0, z1):
    """Pintu servis di sisi kiri kabinet: pelat tipis timbul dengan sekrup di empat sudut (foto sisi kiri)."""
    parts = [box(name, 4, y1 - y0, z1 - z0, m["black-satin"], (-322, (y0 + y1) / 2, z0), radius=3, edge=1)]
    for sy in (y0 + 12, y1 - 12):
        for sz in (z0 + 12, z1 - 12):
            screw = wb.lathe("sekrup", [(0, 0), (5, 0), (4.5, 1.6), (0, 2.2)], [m["steel-bright"]], segments=14)
            parts.append(place(screw, (-324, sy, sz), rot=(0, -90, 0)))
    return parts


def cabinet(m):
    parts = [box("kabinet", 640, 640, 520, m["black"], (0, 0, 110), radius=10, edge=3)]
    parts.append(box("pintu-servis", 6, 420, 380, m["black-satin"], (322, 40, 160), radius=4, edge=1))
    # Sisi kiri (foto sisi kiri): dua pintu servis dan pipa bundar di bawah.
    parts += side_door(m, "pintu-kiri-belakang", 30, 290, 125, 440)
    parts += side_door(m, "pintu-kiri-depan", -300, -110, 125, 330)
    parts.append(cylinder("pipa-bawah", 52, 70, m["heat"], (-322, -40, 165), rot=(0, -90, 0), segments=40))
    parts.append(ring("pipa-bawah-bibir", 56, 46, 6, m["heat"], (-388, -40, 165), rot=(0, -90, 0), segments=40))
    return parts


def housing(m):
    parts = []
    # Rumah drum: prisma lengkung stainless sepanjang Y, seperti foto sisi kiri dan kanan.
    body = slab_from_outline("rumah-drum", arch(600, 420), 560, m["steel-mirror"], -280, 630, bevel=4)
    parts.append(body)
    # Kisi udara di sisi kanan (-X) rumah drum, foto right-center: tiga kolom, tiga baris celah membulat,
    # di sepertiga bawah dinding, condong ke belakang.
    for y in (220, 145, 70):
        for z in (688, 706, 724):
            slot = box("kisi-udara", 62, 3, 8, m["black-satin"], (0, 0, 0), radius=4, edge=0.6)
            parts.append(place(slot, (-300.4, y, z), rot=(0, 0, 90)))
    # Pelat depan hitam yang membawa emblem, sedikit lebih besar dari rumah drum.
    parts.append(slab_from_outline("pelat-depan", arch(680, 400), 26, m["black"], -306, 620, bevel=3))
    parts.append(slab_from_outline("pelat-belakang", arch(640, 410), 22, m["black"], 280, 625, bevel=3))
    # Bingkai stainless di tepi pelat depan, seperti foto depan dan blueprint.
    outer = arch(696, 400)
    inner = [(x * 0.955, y * 0.985 + 14) for x, y in arch(696, 400)]
    trim = wb.curve_slab("bingkai-pelat", [outer, inner[::-1]], 8, m["steel-bright"], bevel_mm=1.2)
    trim.rotation_euler = (math.radians(90), 0, 0)
    trim.location = (0, (-306 - 2) * MM, 618 * MM)
    wb.apply_transform(trim)
    parts.append(trim)
    # Baut kepala bulat di sepanjang lengkung pelat.
    for i in range(15):
        a = math.pi * (i + 0.5) / 15
        bx, bz = 316 * math.cos(a), 1020 + 316 * math.sin(a)
        bolt = wb.lathe("baut", [(0, 0), (7, 0), (6.4, 2.6), (4.2, 4.6), (0, 5.2)], [m["steel-bright"]], segments=20)
        parts.append(place(bolt, (bx, -310, bz), rot=(90, 0, 0)))
    for side in (-1, 1):
        for bz in (700, 860):
            bolt = wb.lathe("baut", [(0, 0), (7, 0), (6.4, 2.6), (4.2, 4.6), (0, 5.2)], [m["steel-bright"]], segments=20)
            parts.append(place(bolt, (side * 316, -310, bz), rot=(90, 0, 0)))
    return parts


def emblem(m):
    """Jangkar emas timbul dan tulisan JANGKAR di pelat depan, mengikuti foto depan."""
    parts = []
    y = -306 - 24  # jangkar di depan papan hitam timbul
    cx, top = 0, 1328
    gold = m["gold"]
    parts.append(ring("jangkar-cincin", 22, 12, 9, gold, (cx, y + 4, top - 2), rot=(90, 0, 0), segments=40))
    parts.append(box("jangkar-batang", 20, 9, 172, gold, (cx, y + 4, top - 192), radius=3, edge=1))
    parts.append(box("jangkar-palang", 108, 9, 16, gold, (cx, y + 4, top - 58), radius=7, edge=1))
    arm = torus_arc("jangkar-lengan", 68, 8, 200, 340, gold)
    place(arm, (cx, y, top - 150))
    parts.append(arm)
    for side in (-1, 1):
        a = math.radians(200 if side < 0 else 340)
        tip = (cx + 68 * math.cos(a), y, top - 150 + 68 * math.sin(a))
        fluke = wb.curve_slab("jangkar-kait", [[(0, 0), (-19 * side, 5), (7 * side, 30)]], 9, gold, bevel_mm=0.6)
        fluke.rotation_euler = (math.radians(90), 0, 0)
        fluke.location = (tip[0] * MM, (y + 4) * MM, (tip[2] - 4) * MM)
        wb.apply_transform(fluke)
        parts.append(fluke)
    # Tulisan JANGKAR, huruf tegak tebal seperti di mesin.
    curve = bpy.data.curves.new("tulisan", "FONT")
    curve.body = "JANGKAR"
    font_path = "C:/Windows/Fonts/bahnschrift.ttf"
    if os.path.exists(font_path):
        curve.font = bpy.data.fonts.load(font_path)
    curve.size = 76 * MM
    curve.extrude = 2.5 * MM
    curve.bevel_depth = 0.5 * MM
    curve.align_x = "CENTER"
    curve.space_character = 1.12
    temp = wb.link(bpy.data.objects.new("tulisan-curve", curve))
    temp.rotation_euler = (math.radians(90), 0, 0)
    temp.location = (cx * MM, (y + 19) * MM, 1032 * MM)
    depsgraph = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(temp.evaluated_get(depsgraph))
    word = wb.link(bpy.data.objects.new("tulisan-jangkar", mesh))
    word.matrix_world = temp.matrix_world
    bpy.data.objects.remove(temp)
    word.data.materials.clear()
    word.data.materials.append(gold)
    wb.apply_transform(word)
    wb.smooth(word.data, angle=30)
    parts.append(word)
    return parts


def text_mesh(name, body, size_mm, mat, loc, extrude_mm=0.4, align="CENTER"):
    """Teks timbul kecil yang menghadap -Y (label panel kendali)."""
    curve = bpy.data.curves.new(name, "FONT")
    curve.body = body
    font_path = "C:/Windows/Fonts/bahnschrift.ttf"
    if os.path.exists(font_path):
        curve.font = bpy.data.fonts.load(font_path, check_existing=True)
    curve.size = size_mm * MM
    curve.extrude = extrude_mm * MM
    curve.align_x = align
    temp = wb.link(bpy.data.objects.new(name + "-curve", curve))
    temp.rotation_euler = (math.radians(90), 0, 0)
    temp.location = tuple(v * MM for v in loc)
    bpy.context.view_layer.update()
    depsgraph = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(temp.evaluated_get(depsgraph))
    obj = wb.link(bpy.data.objects.new(name, mesh))
    obj.matrix_world = temp.matrix_world
    bpy.data.objects.remove(temp)
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    wb.apply_transform(obj)
    return obj


def front_details(m):
    parts = []
    y = -306
    # Cincin pintu drum: lingkaran besar timbul berbaut di tengah pelat (foto depan).
    parts.append(ring("cincin-drum", 238, 222, 10, m["black-satin"], (0, y - 4, 950), rot=(90, 0, 0), segments=128))
    for i in range(12):
        a = 2 * math.pi * (i + 0.5) / 12
        bolt = wb.lathe("baut", [(0, 0), (6, 0), (5.4, 2.2), (3.6, 3.9), (0, 4.4)], [m["steel-bright"]], segments=16)
        parts.append(place(bolt, (230 * math.cos(a), y - 14, 950 + 230 * math.sin(a)), rot=(90, 0, 0)))
    # Papan hitam timbul di belakang jangkar.
    parts.append(box("papan-jangkar", 190, 16, 250, m["black"], (0, y - 7, 1088), radius=6, edge=2))
    # Kaca intip berbingkai kuningan.
    parts.append(ring("kaca-bingkai", 54, 30, 18, m["gold"], (0, y - 2, 950), rot=(90, 0, 0)))
    parts.append(ring("kaca-bingkai-dalam", 34, 26, 22, m["gold"], (0, y - 2, 950), rot=(90, 0, 0)))
    parts.append(cylinder("kaca-intip", 29, 8, m["glass"], (0, y + 2, 950), rot=(90, 0, 0), segments=48))
    # Pintu keluar biji: panel tegak berbingkai stainless, lubang bundar di tengah, talang di bawahnya.
    parts.append(box("pintu-biji", 200, 12, 200, m["black-satin"], (0, y - 6, 680), radius=4, edge=1))
    for side in (-1, 1):
        parts.append(box("pintu-rel", 16, 14, 230, m["steel-bright"], (side * 112, y - 12, 668), radius=2, edge=1))
    parts.append(ring("pintu-lubang", 36, 20, 10, m["steel-bright"], (0, y - 12, 790), rot=(90, 0, 0), segments=48))
    chute = box("talang", 260, 230, 6, m["steel"], (0, -115, 0), radius=4, edge=1)
    chute.rotation_euler = (math.radians(-30), 0, 0)
    chute.location = (0, (y - 14) * MM, 690 * MM)
    wb.apply_transform(chute)
    parts.append(chute)
    for side in (-1, 1):
        wall = box("talang-sisi", 6, 230, 70, m["steel"], (side * 128, -115, 0), radius=2, edge=1)
        wall.rotation_euler = (math.radians(-30), 0, 0)
        wall.location = (0, (y - 14) * MM, 690 * MM)
        wb.apply_transform(wall)
        parts.append(wall)
    # Gagang sampel (trier) bergagang kayu, menyembul miring di kiri atas kaca intip.
    for name, r, length, mat, offset in (("trier", 8, 120, "steel-bright", 0), ("trier-kayu", 15, 110, "wood", 118)):
        rod = cylinder(name, r, length, m[mat], (0, 0, offset), segments=24)
        rod.rotation_euler = (math.radians(68), 0, math.radians(-20))
        rod.location = (-232 * MM, (y - 2) * MM, 975 * MM)
        wb.apply_transform(rod)
        parts.append(rod)
    # Tabung stainless di kiri atas bingkai dengan pipa bengkok ke pelat (foto depan dari bawah).
    parts.append(cylinder("tabung-kiri", 30, 150, m["steel-bright"], (-330, y - 60, 1190), segments=40))
    parts.append(ring("tabung-kiri-kerah", 36, 28, 22, m["steel-bright"], (-330, y - 60, 1180), segments=40))
    parts.append(cable("tabung-pipa", [(-330, y - 60, 1182), (-330, y - 58, 1070), (-305, y - 36, 985), (-268, y - 12, 930)], 8, m["steel-bright"]))
    # Lengan stainless kiri bawah dengan silinder di ujungnya, setinggi panel kendali (foto depan).
    parts.append(cable("lengan-kiri", [(-160, y - 12, 860), (-260, y - 70, 830), (-350, y - 140, 795)], 9, m["steel-bright"]))
    end = cylinder("lengan-kiri-ujung", 30, 110, m["steel-bright"], (0, 0, 0), segments=32)
    end.rotation_euler = (math.radians(75), 0, math.radians(55))
    end.location = (-350 * MM, (y - 140) * MM, 795 * MM)
    wb.apply_transform(end)
    parts.append(end)
    # Klip stainless yang menahan bingkai.
    for side in (-1, 1):
        for cz in (760, 900, 1040):
            parts.append(box("klip-bingkai", 46, 8, 16, m["steel-bright"], (side * 336, y - 8, cz), radius=2, edge=1))
    return parts


def hopper(m):
    parts = []
    x, y = 0, -110
    # Gerbang biji: rangka stainless dengan batang geser mendatar di depannya.
    parts.append(box("gerbang-biji", 170, 130, 64, m["steel"], (x, y, 1385), radius=6, edge=2))
    parts.append(cylinder("gagang-gerbang", 9, 180, m["steel-bright"], (x - 90, y - 82, 1420), rot=(0, 90, 0), segments=20))
    for side in (-1, 1):
        parts.append(box("tiang-gagang", 10, 20, 40, m["steel-bright"], (x + side * 70, y - 72, 1400), radius=2, edge=1))
    parts.append(cylinder("leher-corong", 40, 150, m["hopper"], (x, y, 1449), segments=48))
    funnel = [(36, 1590), (60, 1596), (345, 1905), (350, 1916), (345, 1920), (336, 1916), (54, 1602), (36, 1602)]
    parts.append(place(wb.lathe("corong", [(r, z) for r, z in funnel], [m["hopper"]], segments=128), (x, y, 0)))
    return parts


def control_panel(m):
    """Kotak panel kendali yang MENEMPEL di sisi kiri mesin bagian depan (foto sisi kiri, Ferdi 2026-11-26).

    Profil samping seperti jajar genjang yang tidak sempurna: muka depan miring sekitar 7 derajat ke
    belakang, tutup belakang satu garis miring panjang dari puncak belakang turun ke ujung runcing di
    bawah. Muka atas stainless berisi termometer genggam abu-abu, tombol oranye, keypad inverter hitam,
    dua pengendali suhu (DRUM TEMP, BEAN TEMP), lampu, kenop aliran udara, dan empat sakelar putar; muka
    bawah hitam dengan tombol darurat merah. Merek pembuat panel yang tercetak di foto tidak ditiru."""
    from mathutils import Matrix

    parts, face = [], []
    x, front, base, top, tilt = -492, -335, 550, 1040, 7.0
    lean = (top - base) * math.tan(math.radians(tilt))
    outline = [(front, base), (front + lean, top), (front + lean + 190, top), (front + 26, base - 36)]
    body = wb.curve_slab("panel-badan", [outline], 300, m["black"], bevel_mm=3)
    body.rotation_euler = (math.radians(90), 0, math.radians(90))
    body.location = (x * MM, 0, 0)
    wb.apply_transform(body)
    wb.box_uv(body)
    parts.append(body)
    # Dudukan ke dinding mesin dan soket di sisi luar kotak.
    parts.append(box("panel-dudukan", 40, 150, 130, m["black-satin"], (-330, front + 150, 820), radius=3, edge=1))
    parts.append(box("panel-soket", 4, 34, 34, m["steel-bright"], (x - 152, front + 70, 690), radius=3, edge=1))
    parts.append(cylinder("panel-soket-lubang", 11, 4, m["black-satin"], (x - 154, front + 70, 707), rot=(0, -90, 0), segments=24))

    # Semua isi muka dibangun di bidang tegak y = front, lalu dimiringkan bersama badan di sekitar tepi bawahnya.
    fy = front - 6
    dark = m["ink"]
    face.append(box("panel-atas", 298, 6, 300, m["steel"], (x, front - 3, 740), radius=8, edge=1.5))
    face.append(cylinder("tombol-darurat-cincin", 34, 8, m["black-satin"], (x + 10, front, 648), rot=(90, 0, 0), segments=40))
    face.append(cylinder("tombol-darurat", 28, 22, m["red"], (x + 10, front - 8, 648), rot=(90, 0, 0), segments=40))
    for sx in (-1, 1):
        for sz in (752, 1028):
            screw = wb.lathe("sekrup", [(0, 0), (6, 0), (5.5, 1.8), (0, 2.6)], [m["steel-bright"]], segments=16)
            face.append(place(screw, (x + sx * 134, fy, sz), rot=(90, 0, 0)))
    face.append(box("termometer", 84, 22, 76, m["plastic-grey"], (x - 92, fy - 10, 942), radius=10, edge=3))
    face.append(box("termometer-layar", 62, 4, 28, m["lcd-pale"], (x - 92, fy - 22, 980), radius=3, edge=1))
    for i in range(4):
        face.append(box("termometer-tombol", 10, 6, 6, m["black-satin"], (x - 110 + i * 12, fy - 22, 958), radius=1, edge=0.5))
    for cx, label in ((x + 4, "DRUM TEMP"), (x + 88, "BEAN TEMP")):
        face.append(box("pengendali-suhu", 64, 18, 64, m["black-satin"], (cx, fy - 8, 930), radius=3, edge=1))
        face.append(box("pengendali-angka", 46, 4, 18, m["led-red"], (cx, fy - 18, 970), radius=1, edge=0.5))
        face.append(box("pengendali-angka-2", 46, 4, 10, m["led-green"], (cx, fy - 18, 954), radius=1, edge=0.5))
        face.append(text_mesh("label", label, 11, dark, (cx, fy - 1, 1004)))
    face.append(cylinder("tombol-oranye", 17, 18, m["orange"], (x - 92, fy, 914), rot=(90, 0, 0), segments=32))
    face.append(cylinder("lampu", 9, 12, m["led-red"], (x + 4, fy, 890), rot=(90, 0, 0), segments=24))
    face.append(text_mesh("label", "LAMPU", 10, dark, (x + 4, fy - 1, 912)))
    face.append(ring("kenop-cincin", 28, 18, 6, m["steel-bright"], (x + 88, fy, 890), rot=(90, 0, 0), segments=40))
    face.append(cylinder("kenop-aliran", 17, 26, m["black-satin"], (x + 88, fy, 890), rot=(90, 0, 0), segments=32))
    face.append(text_mesh("label", "AIR FLOW", 10, dark, (x + 88, fy - 1, 924)))
    face.append(box("keypad", 62, 12, 96, m["black-satin"], (x - 92, fy - 6, 782), radius=4, edge=1))
    face.append(box("keypad-angka", 46, 4, 14, m["led-red"], (x - 92, fy - 12, 857), radius=1, edge=0.5))
    for row in range(2):
        for col in range(3):
            face.append(box("keypad-tombol", 11, 5, 9, m["panel"], (x - 106 + col * 14, fy - 12, 820 + row * 14), radius=1, edge=0.5))
    face.append(cylinder("keypad-kenop", 9, 8, m["panel"], (x - 92, fy - 12, 800), rot=(90, 0, 0), segments=20))
    for i, label in enumerate(("AGITATOR", "COOLING", "AIR FLOW", "BURNER")):
        cx = x - 42 + i * 52
        face.append(ring("sakelar-cincin", 15, 9, 5, m["steel-bright"], (cx, fy, 772), rot=(90, 0, 0), segments=32))
        face.append(box("sakelar-tuas", 6, 14, 22, m["panel"], (cx, fy - 6, 761), radius=2, edge=1))
        face.append(text_mesh("label", label, 7.5, dark, (cx, fy - 1, 794)))
    pivot = Vector((0, front * MM, base * MM))
    turn = Matrix.Translation(pivot) @ Matrix.Rotation(math.radians(-tilt), 4, "X") @ Matrix.Translation(-pivot)
    for obj in face:
        obj.data.transform(turn)
    parts += face

    # Kabel daya dari ujung bawah kotak ke lantai, dan selang hitam bergelombang berklem ke sisi kabinet.
    parts.append(cable("kabel-panel", [(x - 60, front + 30, 520), (x - 90, front + 20, 360), (x - 140, front - 20, 150), (x - 200, front - 90, 12)], 9, m["rubber"]))
    hose = [(-345, front + 170, 760), (-338, front + 290, 620), (-330, front + 330, 460), (-334, front + 270, 330)]
    parts.append(cable("selang-gelombang", hose, 13, m["rubber"]))
    for hy, hz in ((front + 292, 610), (front + 318, 410)):
        parts.append(box("klem-selang", 8, 56, 16, m["steel-bright"], (-344, hy, hz), radius=3, edge=1))
    return parts


def cable(name, points_mm, radius_mm, mat):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius_mm * MM
    curve.bevel_resolution = 4
    curve.use_fill_caps = True
    spline = curve.splines.new("BEZIER")
    spline.bezier_points.add(len(points_mm) - 1)
    for bp, (px, py, pz) in zip(spline.bezier_points, points_mm):
        bp.co = (px * MM, py * MM, pz * MM)
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    temp = wb.link(bpy.data.objects.new(name + "-curve", curve))
    depsgraph = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(temp.evaluated_get(depsgraph))
    bpy.data.objects.remove(temp)
    mesh.materials.append(mat)
    wb.smooth(mesh, angle=60)
    return wb.link(bpy.data.objects.new(name, mesh))


def cooling_tray(m):
    parts = []
    cy = -760
    parts.append(cylinder("kaki-bak", 360, 440, m["black"], (0, cy, 110), segments=96, edge=3))
    parts.append(ring("bak-luar", 450, 432, 210, m["black"], (0, cy, 550)))
    parts.append(ring("bak-dalam", 432, 424, 200, m["steel-bright"], (0, cy, 560)))
    parts.append(ring("bak-bibir", 456, 420, 8, m["steel-bright"], (0, cy, 758)))
    floor = cylinder("bak-lantai", 430, 6, m["perforated"], (0, cy, 584), segments=96)
    wb.box_uv(floor)  # proyeksi datar dari atas, supaya lubang tersusun rapi
    parts.append(floor)
    parts.append(cylinder("poros-pengaduk", 16, 150, m["steel-bright"], (0, cy, 590), segments=24))
    for angle in (0, 90):
        arm = cylinder("lengan-pengaduk", 7, 820, m["steel-bright"], (0, 0, 0), rot=(0, 90, 0), segments=16)
        arm.rotation_euler = (0, 0, math.radians(angle))
        arm.location = (0, cy * MM, 640 * MM)
        bpy.context.view_layer.update()
        wb.apply_transform(arm)
        # lathe berdiri dari 0 ke 820 mm; digeser supaya melintang di tengah bak.
        arm.data.transform(__import__("mathutils").Matrix.Translation(Vector((-410 * MM * math.cos(math.radians(angle)), -410 * MM * math.sin(math.radians(angle)), 0))))
        parts.append(arm)
        for s in (-1, 1):
            px = s * 250 * math.cos(math.radians(angle))
            py = s * 250 * math.sin(math.radians(angle))
            paddle = box("sirip-pengaduk", 60, 4, 40, m["steel-bright"], (px, cy + py, 600), rot=(0, 0, angle + 90), radius=2, edge=1)
            parts.append(paddle)
    parts.append(box("laci-sekam", 240, 90, 120, m["black-satin"], (0, cy - 360, 260), radius=4, edge=1))
    parts.append(cylinder("laci-gagang", 6, 120, m["steel-bright"], (-60, cy - 410, 330), rot=(0, 90, 0), segments=16))
    return parts


def cyclone(m):
    """Siklon di belakang tengah mesin, disambung pipa hitam mendatar dari rumah drum; kipas buang dengan
    motor biru duduk di puncaknya (foto belakang, kiri, dan kanan atas). Pipa fleksibel perak ke plafon
    sengaja tidak dimodelkan (Ferdi, 2026-11-26)."""
    parts = []
    x, y = 0, 520
    parts.append(cylinder("wadah-sekam", 135, 250, m["black-satin"], (x, y, 0), segments=64, edge=3))
    parts.append(cylinder("siklon-keluaran", 40, 210, m["black"], (x, y, 245), segments=32))
    parts.append(place(wb.lathe("siklon-kerucut", [(0, 450), (40, 450), (115, 900), (0, 900)], [m["black"]], segments=64), (x, y, 0)))
    parts.append(cylinder("siklon-badan", 115, 430, m["black"], (x, y, 900), segments=64))
    parts.append(ring("siklon-klem", 119, 113, 26, m["steel-bright"], (x, y, 888), segments=64))
    parts.append(cylinder("siklon-masuk", 52, 140, m["black"], (x, 290, 1245), rot=(-90, 0, 0), segments=32))
    parts.append(ring("siklon-flens", 66, 50, 10, m["black-satin"], (x, 290, 1245), rot=(-90, 0, 0), segments=32))
    parts.append(cylinder("rumah-kipas", 130, 70, m["black"], (x, y, 1330), segments=64))
    parts.append(cylinder("flens-motor", 100, 10, m["black-satin"], (x, y, 1400), segments=48))
    parts.append(cylinder("motor-kipas", 74, 160, m["blue"], (x, y, 1410), segments=48))
    for i in range(5):
        parts.append(ring("sirip-motor", 80, 73, 6, m["blue"], (x, y, 1425 + i * 26), segments=48))
    parts.append(cylinder("tutup-motor", 66, 26, m["blue"], (x, y, 1570), segments=48))
    parts.append(box("kotak-terminal", 80, 60, 70, m["blue"], (x, y - 92, 1470), radius=6, edge=2))
    return parts


def gauges(m):
    """Dua pengukur tekanan gas, manifold kuningan, dan katup solenoid di sisi -X bagian belakang
    (foto right-center). Selang gas hitam turun dari ujung manifold ke lantai."""
    parts = []
    for i, (gy, gz) in enumerate(((250, 590), (120, 600))):
        parts.append(cylinder(f"pengukur-belakang-{i}", 40, 6, m["black-satin"], (-322, gy, gz), rot=(0, -90, 0), segments=40))
        parts.append(ring(f"pengukur-bingkai-{i}", 42, 35, 24, m["steel-bright"], (-326, gy, gz), rot=(0, -90, 0), segments=48))
        parts.append(cylinder(f"pengukur-muka-{i}", 35, 3, m["gauge"], (-334, gy, gz), rot=(0, -90, 0), segments=48))
        needle = box(f"pengukur-jarum-{i}", 2, 4, 28, m["red"], (0, 0, 0), radius=0.5, edge=0.3)
        needle.rotation_euler = (math.radians(35 - i * 50), 0, 0)
        needle.location = (-338 * MM, gy * MM, gz * MM)
        wb.apply_transform(needle)
        parts.append(needle)
        parts.append(cylinder(f"pengukur-batang-{i}", 7, gz - 552, m["gold"], (-348, gy, 548), segments=20))
    parts.append(cylinder("manifold", 10, 300, m["gold"], (-348, 285, 540), rot=(90, 0, 0), segments=24))
    for ny in (230, 165, 70):
        parts.append(cylinder("manifold-mur", 14, 18, m["gold"], (-348, ny, 540), rot=(90, 0, 0), segments=6))
    parts.append(box("solenoid-badan", 40, 46, 38, m["gold"], (-352, 10, 522), radius=4, edge=1))
    parts.append(cylinder("solenoid-koil", 22, 52, m["black-satin"], (-352, 10, 560), segments=32))
    parts.append(cylinder("solenoid-mur", 9, 14, m["gold"], (-352, 10, 612), segments=6))
    parts.append(cable("solenoid-kabel", [(-352, -12, 590), (-345, -40, 600), (-326, -60, 598)], 3, m["rubber"]))
    parts.append(cylinder("katup-putar", 14, 16, m["blue"], (-366, 230, 510), rot=(0, -90, 0), segments=24))
    parts.append(cable("selang-gas", [(-348, 292, 540), (-362, 300, 420), (-372, 286, 220), (-420, 250, 20)], 10, m["rubber"]))
    return parts


# ---------------------------------------------------------------- main

POINT_NAMES = {
    "corong": (0, -110, 1820),
    "drum": (0, -310, 950),
    "emblem": (0, -312, 1200),
    "panel": (-492, -300, 960),
    "bak": (0, -760, 700),
    "siklon": (0, 520, 1120),
    "motor": (0, 520, 1480),
}


def export_compressed(path, objects):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.export_scene.gltf(
        filepath=path,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
        export_draco_mesh_compression_enable=True,
        export_draco_mesh_compression_level=6,
        export_draco_position_quantization=14,
        export_draco_normal_quantization=10,
        export_draco_texcoord_quantization=12,
        # AO abu-abu cukup 6 bit (64 tingkat); bawaan 10 bit menambah sekitar 500 KB.
        export_draco_color_quantization=int(wb.param("AO_BITS", "6")),
        export_image_format="WEBP",
        export_image_quality=86,
        # AO verteks (F-05 T12) ikut ke GLB sebagai COLOR_0; three.js mengalikannya ke warna dasar.
        **({"export_vertex_color": "ACTIVE"} if AO_DIST > 0 else {}),
    )


def write_points(path):
    from bpy_extras.object_utils import world_to_camera_view

    scene = bpy.context.scene
    out = {}
    for name, (x, y, z) in POINT_NAMES.items():
        co = world_to_camera_view(scene, scene.camera, Vector((x * MM, y * MM, z * MM)))
        out[name] = {"x": round(co.x, 4), "y": round(1 - co.y, 4)}
    with open(path, "w", encoding="utf-8") as f:
        json.dump({"note": "x dan y 0..1 dari kiri atas still", "points": out}, f, indent=2)


def main():
    wb.reset()
    m = materials()
    parts = []
    # Bagian dikelompokkan di bawah empty grup-<nama>, supaya three.js bisa mengurainya (exploded view).
    groups = {
        "rumah": (castors, cabinet, housing, gauges),
        "pelat": (emblem, front_details),
        "corong": (hopper,),
        "panel": (control_panel,),
        "bak": (cooling_tray,),
        "siklon": (cyclone,),
    }
    empties = []
    for name, builders in groups.items():
        empty = wb.link(bpy.data.objects.new("grup-" + name, None))
        empties.append(empty)
        for build in builders:
            for part in build(m):
                part.parent = empty
                parts.append(part)
    # Pelat depan, bingkainya, dan bautnya dibuat di housing() tetapi harus ikut maju bersama emblem.
    pelat = bpy.data.objects["grup-pelat"]
    for part in parts:
        if part.parent and part.parent.name == "grup-rumah" and part.name.split(".")[0] in ("pelat-depan", "bingkai-pelat", "baut"):
            part.parent = pelat
    bevel_hopper(parts)
    weighted_normals(parts)
    if AO_DIST > 0:
        bake_vertex_ao(parts)
    for p in parts:
        if any(slot.material and slot.material.get("wb_tile_mm") for slot in p.material_slots):
            wb.detail_uv(p)
    wb.note(template="roaster (proyek)", sumber="jangkar-roaster-grinder/roaster, 8 foto dan blueprint Ferdi", parts=len(parts))
    # Render serealistis mungkin di GPU (Ferdi, 2026-11-26): pantulan berlapis untuk stainless dan
    # kuningan, ambang sampel adaptif yang ketat, dan denoiser di GPU bila tersedia.
    cyc = bpy.context.scene.cycles
    cyc.max_bounces, cyc.diffuse_bounces, cyc.glossy_bounces, cyc.transmission_bounces = 16, 6, 10, 10
    cyc.adaptive_threshold = 0.004
    if hasattr(cyc, "denoising_use_gpu"):
        cyc.denoising_use_gpu = True
    bpy.context.scene.render.use_persistent_data = True
    # GLB untuk web diekspor sendiri dengan kompresi Draco dan tekstur WebP (batas 5 MB check-glb).
    glb_paths = wb.outputs("OUT_GLB")
    os.environ["OUT_GLB"] = ""
    wb.finish_product(parts, theme=wb.param("THEME", "light"), hue=GOLD, stage_kind="none")
    for path in glb_paths:
        export_compressed(path, parts + empties)
        wb.note(glb={"draco": True, "images": "WEBP"})
        wb.write_meta()
    points = wb.param("POINTS")
    if points and bpy.context.scene.camera:
        write_points(points)
    blend = wb.param("SAVE_BLEND")
    if blend:
        os.makedirs(os.path.dirname(os.path.abspath(blend)), exist_ok=True)
        bpy.ops.file.pack_all()
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(blend), compress=True, copy=True)
        wb.note(blend=os.path.abspath(blend))
        wb.write_meta()


def weighted_normals(parts):
    """Normal berbobot luas muka di setiap bagian, tepi tajam dipertahankan: bidang datar yang lebar tetap rata
    dan bevel kecil menangkap cahaya tanpa noda bayangan di permukaan besarnya. Diterapkan supaya ikut ke GLB."""
    done = 0
    for obj in parts:
        if obj.type != "MESH" or not obj.data.polygons:
            continue
        mod = obj.modifiers.new("normal-berbobot", "WEIGHTED_NORMAL")
        mod.mode = "FACE_AREA"
        mod.weight = 50
        mod.keep_sharp = True
        wb.apply_modifiers(obj)
        done += 1
    wb.note(weighted_normals=done)


def bevel_hopper(parts):
    """Tepi corong dan lehernya dibevel kecil (aturan tepi L-15), supaya bibir corong memantulkan cahaya tanpa patah
    (F-05 T12, penilaian "seperti plastik" 51e0e35). Bagian lain sudah dibevel di primitifnya."""
    for obj in parts:
        if obj.type == "MESH" and obj.name.split(".")[0] in ("corong", "leher-corong", "gerbang-biji"):
            wb.bevel_edges(obj, width_mm=1.0, segments=2, angle=30)


def bake_vertex_ao(parts):
    """Ambient occlusion dipanggang ke warna verteks (atribut `ao`, ekspor COLOR_0), tanpa tekstur baru dan tanpa AO
    pascaproses di peramban (beban GPU terus-menerus di Android kelas menengah). Celah dan sambungan jadi lebih gelap
    dari bidang terbuka. Jarak AO pendek (AO_DIST mm) supaya hanya celah yang menggelap, lalu kekuatannya diredam
    (AO_STRENGTH) karena verteks bidang lebar sedikit: gradien penuh akan terbaca sebagai noda."""
    # Hanya bagian selebar AO_MIN mm ke atas: label, baut, dan tombol kecil tidak membentuk celah yang terbaca di
    # layar, tetapi verteksnya yang rapat (teks) menambah ratusan KB warna verteks.
    # Logam tidak diberi AO: three.js memakai warna dasar logam sebagai warna pantulannya, jadi AO di sana meredupkan
    # seluruh pantulan stainless, bukan hanya celahnya (A/B poster putaran pertama, 2026-12-03).
    def metallic(o):
        for slot in o.material_slots:
            node = slot.material and slot.material.node_tree and slot.material.node_tree.nodes.get("Principled BSDF")
            if node and node.inputs["Metallic"].default_value > 0.5:
                return True
        return False

    meshes = [o for o in parts if o.type == "MESH" and o.data.polygons and max(o.dimensions) >= AO_MIN * MM
              and not metallic(o)]
    for obj in meshes:
        attr = obj.data.color_attributes.get("ao") or obj.data.color_attributes.new("ao", "FLOAT_COLOR", "POINT")
        obj.data.color_attributes.active_color = attr
        obj.data.attributes.active_color = attr
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = wb.param_int("AO_SAMPLES", 128)
    if scene.world is None:
        scene.world = bpy.data.worlds.new("ao")
    scene.world.light_settings.distance = AO_DIST * MM
    scene.render.bake.target = "VERTEX_COLORS"
    bpy.ops.object.select_all(action="DESELECT")
    for obj in meshes:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.bake(type="AO", target="VERTEX_COLORS")
    strength = AO_STRENGTH
    lo = 1.0
    for obj in meshes:
        attr = obj.data.color_attributes["ao"]
        for d in attr.data:
            ao = d.color[0]
            v = 1.0 - strength * (1.0 - ao)
            lo = min(lo, v)
            d.color = (v, v, v, 1.0)
    wb.note(vertex_ao={"meshes": len(meshes), "distance_mm": AO_DIST, "strength": strength, "darkest": round(lo, 3)})



if __name__ == "__main__":
    main()
