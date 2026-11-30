# SPDX-License-Identifier: MIT
"""Grinder kopi Jangkar, dimodelkan dari 3 foto asli dan papan referensi Ferdi
(jangkar-roaster-grinder/grinder/, 2026-11-26). Papan referensi hanya garis besar; bentuk mengikuti foto.
Ukuran perkiraan: tinggi sekitar 710 mm, alas 260 x 320 mm.

Kedua tanda di sisi kanan mesin ikut dimodelkan (Ferdi, 2026-11-30: grinder tampil dengan dua tandanya):
lencana segitiga perak MANGKOCAK bergambar gunung di badan silinder rumah motor (tekstur dari
badge_mangkocak.py), dan emblem jangkar krom bertali di kolom, tepat di bawah rumah motor. Keduanya
menghadap +X, jadi still diambil dari depan kanan (AZIMUTH positif) supaya keduanya terlihat.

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
        "black": powder_coat(wb.material("cat-hitam", "wrinkle-paint", color="#1c1c1d", bake=r.BAKE or None), 0.6),
        "satin": powder_coat(wb.material("hitam-satin", "satin", color="#1f1f21"), 0.46),
        "steel": wb.material("stainless-terang", "polished-steel"),
        "alu": wb.material("aluminium", "brushed-metal", bake=r.BAKE or None),
        "glass": wb.material("kaca-asap", "glass", color="#8f8678"),
        "rubber": wb.material("karet", "rubber"),
        "silver": wb.material("jangkar-perak", "chrome"),
        "badge": badge_material(),
        "print": wb.material("skala-cetak", "plastic-matte", color="#e7e5df"),
    }


def powder_coat(mat, roughness):
    """Cat bubuk doff seperti di foto: tanpa lapisan bening, supaya hitamnya tidak berkilau seperti plastik."""
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    for name in ("Coat Weight", "Clearcoat"):
        if name in bsdf.inputs:
            bsdf.inputs[name].default_value = 0.0
    bsdf.inputs["Roughness"].default_value = roughness
    return mat


BADGE = os.path.join(os.getcwd(), "tools", "blender", "textures", "mangkocak-badge.png")


def badge_material():
    """Pelat cetak perak: tekstur lencana sebagai warna dasar, setengah logam dan agak doff seperti di foto."""
    mat = wb.material("lencana-mangkocak", "aluminium", image=BADGE)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Metallic"].default_value = 0.45
    bsdf.inputs["Roughness"].default_value = 0.34
    if "Anisotropic" in bsdf.inputs:
        bsdf.inputs["Anisotropic"].default_value = 0.0
    return mat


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


def tube(name, points_mm, radius_mm, mat, ring=6):
    """Tabung mengikuti titik 3D (mm), lewat kurva berbevel yang langsung dijadikan mesh."""
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.bevel_depth = radius_mm * MM
    curve.bevel_resolution = max(1, ring // 4)
    curve.use_fill_caps = True
    spline = curve.splines.new("POLY")
    spline.points.add(len(points_mm) - 1)
    for p, (x, y, z) in zip(spline.points, points_mm):
        p.co = (x * MM, y * MM, z * MM, 1)
    temp = wb.link(bpy.data.objects.new(name + "-kurva", curve))
    depsgraph = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(temp.evaluated_get(depsgraph))
    bpy.data.objects.remove(temp)
    bpy.data.curves.remove(curve)
    mesh.materials.append(mat)
    wb.smooth(mesh, angle=60)
    return wb.link(bpy.data.objects.new(name, mesh))


def rope(mat, z_top, z_bottom, coil=5.4, turns=4.5, strands=3, strand_r=0.95, twist_mm=7.0):
    """Tali krom yang melilit batang jangkar: lilitan heliks, tiap lilitan dipilin dari tiga serat."""
    n = 520
    centre = []
    for i in range(n + 1):
        t = i / n
        a = t * turns * 2 * math.pi
        centre.append((coil * math.cos(a), coil * math.sin(a), z_top + (z_bottom - z_top) * t))
    length = sum(math.dist(centre[i], centre[i + 1]) for i in range(n))
    parts = []
    for k in range(strands):
        pts = []
        walked = 0.0
        for i, c in enumerate(centre):
            if i:
                walked += math.dist(centre[i - 1], c)
            nxt = centre[min(i + 1, n)] if i < n else c
            prv = centre[max(i - 1, 0)]
            tx, ty, tz = (nxt[0] - prv[0], nxt[1] - prv[1], nxt[2] - prv[2])
            tl = math.sqrt(tx * tx + ty * ty + tz * tz) or 1
            tx, ty, tz = tx / tl, ty / tl, tz / tl
            # Normal menunjuk ke sumbu batang, binormal tegak lurus keduanya.
            nx, ny, nz = -c[0] / coil, -c[1] / coil, 0.0
            bx, by, bz = ty * nz - tz * ny, tz * nx - tx * nz, tx * ny - ty * nx
            psi = 2 * math.pi * (k / strands + walked / twist_mm)
            off = strand_r * 1.15
            pts.append((
                c[0] + off * (nx * math.cos(psi) + bx * math.sin(psi)),
                c[1] + off * (ny * math.cos(psi) + by * math.sin(psi)),
                c[2] + off * (nz * math.cos(psi) + bz * math.sin(psi)),
            ))
        parts.append(tube("jangkar-tali", pts, strand_r, mat, ring=6))
    wb.note(tali={"panjang_mm": round(length), "serat": strands})
    return parts


def anchor_emblem(m, x_face, y, z_mid, slope_deg):
    """Emblem jangkar krom bertali di sisi +X kolom (foto 17.19.03): cincin, palang, batang dililit tali,
    lengan melengkung dengan ujung kait. Tinggi sekitar 100 mm. Dibangun di bidang XZ menghadap -Y, lalu
    diputar menghadap +X dan dimiringkan mengikuti kemiringan muka kolom."""
    s = m["silver"]
    parts = [
        r.place(r.torus_arc("jangkar-cincin", 7.5, 2.2, 0, 360, s, segments=40, ring_segments=12), (0, 0, 45)),
        r.box("jangkar-palang", 30, 6, 5.5, s, (0, 0, 31), radius=2.6, edge=1),
        r.cylinder("jangkar-palang-ujung", 3.4, 4, s, (-17, 0, 33.7), rot=(0, 90, 0), segments=20, edge=0.8),
        r.cylinder("jangkar-palang-ujung", 3.4, 4, s, (13, 0, 33.7), rot=(0, 90, 0), segments=20, edge=0.8),
        r.cylinder("jangkar-batang", 3.2, 76, s, (0, 0, -44), segments=24, edge=1.2),
        r.place(r.torus_arc("jangkar-lengan", 23, 2.8, 198, 342, s, segments=40, ring_segments=12), (0, 0, -22)),
        r.cylinder("jangkar-mahkota", 4.6, 7, s, (0, -3.5, -45.5), rot=(-90, 0, 0), segments=24, edge=1.5),
    ]
    # Ujung kait: bilah pendek di kedua ujung lengan, condong ke luar dan ke atas.
    for side, angle in ((-1, 198), (1, 342)):
        a = math.radians(angle)
        fx, fz = 23 * math.cos(a), -22 + 23 * math.sin(a)
        parts.append(r.box("jangkar-kait", 7, 5, 13, s, (fx, 0, fz - 4), rot=(0, side * 38, 0), radius=2.4, edge=0.8))
    parts += rope(s, z_top=26, z_bottom=-34)
    # Dua langkah terpisah: hadapkan ke +X dulu, baru miringkan mengikuti muka kolom (sumbu Y dunia).
    for p in parts:
        p.rotation_euler = (0, 0, math.radians(90))
        wb.apply_transform(p)
        p.rotation_euler = (0, math.radians(-slope_deg), 0)
        p.location = ((x_face + 3.6) * MM, y * MM, z_mid * MM)
        wb.apply_transform(p)
    return parts


def mangkocak_badge(mat, radius, axis_z, y_centre, phi_deg=4.0, image_mm=90.0, n=14):
    """Lencana segitiga yang menempel melengkung di badan silinder rumah motor (sumbu sepanjang Y), sisi +X.
    Kisi segitiga dipetakan ke permukaan silinder supaya pelat tidak melayang di tepinya; UV mengikuti
    posisi segitiga di gambar tekstur (badge_mangkocak.py: puncak 36 px, alas 948 px, dari 1024 px)."""
    import bmesh

    apex, left, right = (0.5, 36 / 1024), (36 / 1024, 948 / 1024), (988 / 1024, 948 / 1024)
    R = radius + 0.7
    phi0 = math.radians(phi_deg)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    grid = {}
    for i in range(n + 1):
        for j in range(n + 1 - i):
            a, b = i / n, j / n
            u = apex[0] * (1 - a - b) + left[0] * a + right[0] * b
            v = apex[1] * (1 - a - b) + left[1] * a + right[1] * b
            along = (u - 0.5) * image_mm  # ke kanan pemirsa di +X = +Y
            up = (0.5 - v) * image_mm
            phi = phi0 + up / R
            co = (R * math.cos(phi) * MM, (y_centre + along) * MM, (axis_z + R * math.sin(phi)) * MM)
            grid[(i, j)] = (bm.verts.new(co), (u, 1 - v))
    faces = []
    for i in range(n):
        for j in range(n - i):
            faces.append(((i, j), (i + 1, j), (i, j + 1)))
            if j < n - i - 1:
                faces.append(((i + 1, j), (i + 1, j + 1), (i, j + 1)))
    for tri in faces:
        face = bm.faces.new([grid[k][0] for k in tri])
        for loop, k in zip(face.loops, tri):
            loop[uv_layer].uv = grid[k][1]
    bm.normal_update()
    # Normal harus menghadap ke luar silinder (+X).
    if sum(f.normal.x for f in bm.faces) < 0:
        for f in bm.faces:
            f.normal_flip()
    mesh = bpy.data.meshes.new("lencana-mangkocak")
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    obj = wb.link(bpy.data.objects.new("lencana-mangkocak", mesh))
    sol = obj.modifiers.new("tebal", "SOLIDIFY")
    sol.thickness = 0.6 * MM
    sol.offset = -1
    wb.apply_modifiers(obj)
    wb.smooth(obj.data, angle=30)
    return obj


def build(m):
    parts = []
    # Alas pelat hitam bersudut terpancung (segi delapan memanjang seperti di foto), dengan kaki karet.
    outline = [(-131, -118), (-84, -166), (84, -166), (131, -118), (131, 118), (92, 166), (-92, 166), (-131, 118)]
    base = wb.curve_slab("alas", [outline], 18, m["satin"], bevel_mm=3)
    base.location = (0, 0, 9 * MM)
    wb.apply_transform(base)
    parts.append(base)
    for x in (-100, 100):
        for y in (-130, 130):
            parts.append(r.cylinder("kaki-karet", 14, 6, m["rubber"], (x, y, 0), segments=20))
    # Kolom meruncing, puncaknya sedikit ke belakang seperti di foto samping.
    parts.append(frustum("kolom", (178, 236), (112, 138), 300, m["black"], z0=18, y_shift=18))
    # Emblem jangkar di muka +X kolom, tepat di bawah rumah motor (foto 17.19.03): muka kolom pada tinggi z
    # berada di x = 89 - 33 * (z - 18) / 300, miring sekitar 6,3 derajat.
    z_anchor = 252
    x_face = 89 - 33 * (z_anchor - 18) / 300
    parts += anchor_emblem(m, x_face, 24, z_anchor, slope_deg=math.degrees(math.atan(33 / 300)))
    parts.append(r.cylinder("saklar-belakang", 10, 22, m["satin"], (0, 132, 70), rot=(-90, 0, 0), segments=20))
    # Rumah motor: silinder mendatar dari depan ke belakang, tutup belakang membulat dengan baut stainless.
    zc = 412
    parts.append(r.cylinder("rumah-motor", 96, 300, m["black"], (0, -150, zc), rot=(-90, 0, 0), segments=96, edge=4))
    # Lencana segitiga di sisi +X rumah motor, sepertiga panjangnya dari kepala (foto 17.11.30 (7) dan 17.19.03).
    parts.append(mangkocak_badge(m["badge"], 96, zc, -52))
    back = wb.lathe("tutup-belakang", [(0, 0), (92, 0), (96, 6), (94, 16), (80, 26), (40, 32), (0, 33)], [m["satin"]], segments=96)
    parts.append(r.place(back, (0, 150, zc), rot=(-90, 0, 0)))
    parts.append(r.cylinder("baut-belakang", 7, 6, m["steel"], (0, 183, zc), rot=(-90, 0, 0), segments=20))
    for i in range(4):
        a = math.radians(45 + i * 90)
        parts.append(r.cylinder("baut-rumah", 5, 5, m["steel"], (100 * math.cos(a), -148, zc + 100 * math.sin(a)), rot=(90, 0, 0), segments=14))
    # Kepala penggiling di depan: cincin pengatur kehalusan bergerigi, piringan depan, kenop stainless di tengah.
    parts.append(r.cylinder("kepala", 104, 46, m["black"], (0, -196, zc), rot=(-90, 0, 0), segments=96, edge=3))
    # Skala kehalusan tercetak putih di tepi cincin kepala (foto 17.11.30 (7)), bukan gerigi: tiap 4 derajat,
    # garis panjang tiap kelipatan lima, hanya di setengah atas cincin yang menghadap barista.
    for i in range(-24, 25):
        long = i % 5 == 0
        parts.append(r.box("skala-garis", 1.4, 9 if long else 5, 0.7, m["print"], (104.1 * math.sin(math.radians(i * 4)), -189 if long else -191, zc + 104.1 * math.cos(math.radians(i * 4))), rot=(0, i * 4, 0), radius=0.3, edge=0.1))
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
