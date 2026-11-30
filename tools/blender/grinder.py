# SPDX-License-Identifier: MIT
"""Grinder kopi Jangkar, dimodelkan dari 3 foto asli dan papan referensi Ferdi
(jangkar-roaster-grinder/grinder/, 2026-11-26). Papan referensi hanya garis besar; bentuk mengikuti foto.
Ukuran perkiraan: tinggi sekitar 710 mm, alas 260 x 320 mm.

Logo segitiga di rumah motor pada foto adalah merek pabrikan grinder dan sengaja TIDAK ditiru. Emblem
jangkar perak di sisi kolom adalah milik Jangkar dan ikut dimodelkan.

Sumbu sama dengan roaster.py: depan menghadap -Y, Z ke atas, lantai di z = 0. Memakai helper roaster.py.

    node .workbench/skills/creative-mode/scripts/blender-model.mjs tools/blender/grinder.py \
        --glb apps/web/public/arah/grinder.glb --preview docs/design/assets/grinder-sheet.png
"""
import math
import os
import sys

sys.path.insert(0, os.path.join(os.getcwd(), "tools", "blender"))
sys.path.insert(0, os.path.join(os.getcwd(), ".workbench", "skills", "creative-mode", "scripts", "blender"))
import bpy  # noqa: E402

import roaster as r  # noqa: E402
import wb_studio as wb  # noqa: E402

MM = wb.MM


def materials():
    return {
        "black": wb.material("cat-hitam", "wrinkle-paint", color="#1c1c1d", bake=r.BAKE or None),
        "satin": wb.material("hitam-satin", "satin", color="#1f1f21"),
        "steel": wb.material("stainless-terang", "polished-steel"),
        "alu": wb.material("aluminium", "brushed-metal", bake=r.BAKE or None),
        "glass": wb.material("kaca-asap", "glass", color="#8f8678"),
        "rubber": wb.material("karet", "rubber"),
        "silver": wb.material("jangkar-perak", "chrome"),
    }


def frustum(name, bottom, top, height, mat, z0=0.0, y_shift=0.0):
    """Kolom limas terpancung: alas (lebar, dalam) ke puncak (lebar, dalam), sudut membulat lewat bevel."""
    import bmesh

    (bw, bd), (tw, td) = bottom, top
    bm = bmesh.new()
    lo = [(-bw / 2, -bd / 2, 0), (bw / 2, -bd / 2, 0), (bw / 2, bd / 2, 0), (-bw / 2, bd / 2, 0)]
    hi = [(-tw / 2, -td / 2 + y_shift, height), (tw / 2, -td / 2 + y_shift, height), (tw / 2, td / 2 + y_shift, height), (-tw / 2, td / 2 + y_shift, height)]
    vl = [bm.verts.new((x * MM, y * MM, (z + z0) * MM)) for x, y, z in lo]
    vh = [bm.verts.new((x * MM, y * MM, (z + z0) * MM)) for x, y, z in hi]
    bm.faces.new(vl[::-1])
    bm.faces.new(vh)
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((vl[i], vl[j], vh[j], vh[i]))
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    obj = wb.link(bpy.data.objects.new(name, mesh))
    bev = obj.modifiers.new("sudut", "BEVEL")
    bev.width = 10 * MM
    bev.segments = 6
    bev.limit_method = "ANGLE"
    wb.apply_modifiers(obj)
    wb.smooth(obj.data, angle=40)
    wb.box_uv(obj)
    return obj


def anchor_badge(m, x, y, z, scale=1.0, facing="x"):
    """Emblem jangkar perak kecil, menghadap +X (sisi kanan kolom)."""
    parts = []
    s = scale
    rot = (90, 0, 90) if facing == "x" else (90, 0, 0)
    parts.append(r.ring("emblem-cincin", 9 * s, 5 * s, 4, m["silver"], (0, 0, 70 * s), rot=(90, 0, 0), segments=24))
    parts.append(r.box("emblem-batang", 6 * s, 4, 62 * s, m["silver"], (0, 0, 8 * s), radius=1, edge=0.5))
    parts.append(r.box("emblem-palang", 34 * s, 4, 5 * s, m["silver"], (0, 0, 54 * s), radius=2, edge=0.5))
    arm = r.torus_arc("emblem-lengan", 22 * s, 3 * s, 200, 340, m["silver"], segments=24, ring_segments=10)
    r.place(arm, (0, 2, 26 * s))
    parts.append(arm)
    for p in parts:
        p.rotation_euler = tuple(math.radians(a) for a in ((0, 0, 90) if facing == "x" else (0, 0, 0)))
        p.location = (x * MM, y * MM, z * MM)
        wb.apply_transform(p)
    return parts


def build(m):
    parts = []
    # Alas pelat hitam dengan kaki karet.
    base = wb.curve_slab("alas", [wb.rounded_rect(262, 322, 40)], 18, m["satin"], bevel_mm=3)
    base.location = (0, 0, 9 * MM)
    wb.apply_transform(base)
    parts.append(base)
    for x in (-100, 100):
        for y in (-130, 130):
            parts.append(r.cylinder("kaki-karet", 14, 6, m["rubber"], (x, y, 0), segments=20))
    # Kolom meruncing, puncaknya sedikit ke belakang seperti di foto samping.
    parts.append(frustum("kolom", (178, 236), (112, 138), 300, m["black"], z0=18, y_shift=18))
    parts += anchor_badge(m, 77, 10, 128, scale=1.0, facing="x")
    parts.append(r.cylinder("saklar-belakang", 10, 22, m["satin"], (0, 132, 70), rot=(-90, 0, 0), segments=20))
    # Rumah motor: silinder mendatar dari depan ke belakang, tutup belakang membulat dengan baut stainless.
    zc = 412
    parts.append(r.cylinder("rumah-motor", 96, 300, m["black"], (0, -150, zc), rot=(-90, 0, 0), segments=96, edge=4))
    back = wb.lathe("tutup-belakang", [(0, 0), (92, 0), (96, 6), (94, 16), (80, 26), (40, 32), (0, 33)], [m["satin"]], segments=96)
    parts.append(r.place(back, (0, 150, zc), rot=(-90, 0, 0)))
    parts.append(r.cylinder("baut-belakang", 7, 6, m["steel"], (0, 183, zc), rot=(-90, 0, 0), segments=20))
    for i in range(4):
        a = math.radians(45 + i * 90)
        parts.append(r.cylinder("baut-rumah", 5, 5, m["steel"], (100 * math.cos(a), -148, zc + 100 * math.sin(a)), rot=(90, 0, 0), segments=14))
    # Kepala penggiling di depan: cincin pengatur kehalusan bergerigi, piringan depan, kenop stainless di tengah.
    parts.append(r.cylinder("kepala", 104, 46, m["black"], (0, -196, zc), rot=(-90, 0, 0), segments=96, edge=3))
    teeth = 72
    for i in range(teeth):
        a = 2 * math.pi * i / teeth
        tooth = r.box("gerigi", 6, 12, 8, m["satin"], (0, 0, 0), radius=1, edge=0.5)
        tooth.rotation_euler = (0, a, 0)
        tooth.location = (108 * math.sin(a) * MM, -192 * MM, (zc + 108 * math.cos(a)) * MM)
        wb.apply_transform(tooth)
        parts.append(tooth)
    parts.append(r.ring("skala", 102, 88, 4, m["satin"], (0, -244, zc), rot=(90, 0, 0), segments=96))
    parts.append(r.cylinder("piringan-depan", 84, 18, m["satin"], (0, -246, zc), rot=(90, 0, 0), segments=96))
    parts.append(r.cylinder("kenop-tengah", 16, 14, m["steel"], (0, -262, zc), rot=(90, 0, 0), segments=32))
    parts.append(r.cylinder("tuas-samping", 9, 60, m["satin"], (-104, -205, zc + 6), rot=(0, -90, 0), segments=20))
    parts.append(r.cylinder("tuas-kenop", 16, 18, m["satin"], (-164, -205, zc + 6), rot=(0, -90, 0), segments=24))
    # Corong keluar bubuk dan tuas penahan kantong di bawah kepala.
    parts.append(r.box("blok-corong", 74, 70, 64, m["black"], (0, -200, zc - 150), radius=6, edge=2))
    parts.append(r.cylinder("corong-keluar", 22, 60, m["steel"], (0, -214, zc - 210), segments=32))
    parts.append(r.box("tuas-kantong", 120, 14, 8, m["steel"], (0, -262, zc - 168), radius=3, edge=1))
    parts.append(r.box("tuas-kantong-kaki", 12, 44, 8, m["steel"], (-54, -238, zc - 168), radius=2, edge=1))
    parts.append(r.box("tuas-kantong-kaki", 12, 44, 8, m["steel"], (54, -238, zc - 168), radius=2, edge=1))
    # Leher dan corong kaca gelap berbentuk mangkuk dengan tutup hitam.
    yh = -70
    parts.append(r.cylinder("leher-corong", 38, 52, m["satin"], (0, yh, zc + 90), segments=48))
    bowl = [
        (30, 0), (46, 8), (76, 52), (104, 118), (120, 182), (126, 222), (128, 230),
        (124, 230), (122, 222), (116, 182), (100, 118), (72, 54), (42, 12), (30, 6),
    ]
    parts.append(r.place(wb.lathe("corong-kaca", bowl, [m["glass"]], segments=128), (0, yh, zc + 140)))
    parts.append(r.ring("tutup-corong", 132, 0.1, 12, m["satin"], (0, yh, zc + 368), segments=96))
    parts.append(r.cylinder("tutup-kenop", 12, 8, m["steel"], (0, yh, zc + 380), segments=24))
    return parts


def main():
    wb.reset()
    m = materials()
    parts = build(m)
    for p in parts:
        if any(slot.material and slot.material.get("wb_tile_mm") for slot in p.material_slots):
            wb.detail_uv(p)
    cyc = bpy.context.scene.cycles
    cyc.max_bounces, cyc.glossy_bounces, cyc.transmission_bounces = 16, 10, 12
    glb_paths = wb.outputs("OUT_GLB")
    os.environ["OUT_GLB"] = ""
    wb.note(template="grinder (proyek)", sumber="jangkar-roaster-grinder/grinder, 3 foto dan papan referensi Ferdi", parts=len(parts))
    wb.finish_product(parts, theme=wb.param("THEME", "light"), hue="#c29a45", stage_kind="none")
    for path in glb_paths:
        r.export_compressed(path, parts)
        wb.note(glb={"draco": True, "images": "WEBP"})
        wb.write_meta()


main()
