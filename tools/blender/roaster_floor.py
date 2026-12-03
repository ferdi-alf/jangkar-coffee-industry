"""Bayangan dan AO lantai mesin roaster, dipanggang di Cycles GPU (F-05 T16, revisi gate visual 1).

Ferdi (2026-12-03): "ciptakan kedalaman ruangan sehingga mesin tak terlihat mengambang dan juga memiliki bayangan
rill". Bayangan lampu sorot waktu nyata pernah ditolak (memanjang jadi garis tipis, tepi keras di ponsel), jadi
bayangannya dipanggang sekali: mesin tidak bergerak, jadi bayangan panggang benar dari setiap bidikan, tanpa beban GPU.

Cara kerja:
1. Membuka roaster-model.blend. Hanya mesh di bawah empty `grup-*` (mesin) yang dirender; lampu dan kamera dibuang.
2. Bidang lantai SPAN meter persegi di bawah pusat jejak mesin, bahan putih difus tanpa kilap.
3. Cahaya: matahari berdiameter sudut SUN_ANGLE derajat (bayangan lunak) dari arah lampu kunci web di HomeStage
   (azimut dari +Z three ke +X), elevasi SUN_ELEV derajat; langit seragam untuk AO.
4. Dipanggang DUA kali (difus langsung dan tidak langsung, tanpa warna): dengan mesin dan tanpa mesin. Hasil bagi
   keduanya adalah pengali bayangan murni (1 = tanpa bayangan), bebas dari terang lampu itu sendiri.
5. Derau dasar 2 persen dipangkas (garis samar sampel langit di bidang terbuka), lalu tepi tekstur dipaksa ke 1
   dengan pudar halus, jadi tidak ada garis di batas bidang. Disimpan WebP abu kualitas 82 (atau PNG bila jalur
   keluarannya .png), langsung siap dipakai web.

Dipanggil:
    blender -b tools/blender/out/roaster-model.blend --python tools/blender/roaster_floor.py --         apps/web/public/arah/lantai-bayangan.webp 1024 6
Tercetak di akhir: FLOOR {"center": [x, z] koordinat three, "y": lantai, "span": meter}; nilainya harus sama dengan
`BAKE` di apps/web/modules/about/process/stage/studio-floor.ts.
"""
import json
import math
import sys

import bpy
import numpy as np
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
OUT = args[0]
PX = int(args[1]) if len(args) > 1 else 1024
SPAN = float(args[2]) if len(args) > 2 else 6.0
SAMPLES = 1024
SUN_ELEV = 58.0
SUN_ANGLE = 15.0
# Arah horizontal lampu kunci web (HomeStage Lights: spotLight [2.16, 6.92, 3.18] ke titik [0, 0.9, 0.1], elevasi 58).
KEY_THREE = (2.6, 3.7)  # (x, z) three
SKY = 0.5
SUN = 4.6  # irradiansi tegak lurus; horizontalnya sekitar 2,5 kali langit

scene = bpy.context.scene

# GPU (memori proyek: render di GPU). Pilih backend pertama yang punya perangkat.
prefs = bpy.context.preferences.addons["cycles"].preferences
for backend in ("OPTIX", "CUDA", "HIP", "ONEAPI", "METAL"):
    try:
        prefs.compute_device_type = backend
    except TypeError:
        continue
    prefs.get_devices()
    gpus = [d for d in prefs.devices if d.type != "CPU"]
    if gpus:
        for d in prefs.devices:
            d.use = d.type != "CPU"
        scene.cycles.device = "GPU"
        print("FLOOR device", backend, [d.name for d in gpus])
        break


def root_of(o):
    while o.parent:
        o = o.parent
    return o


machine = [o for o in scene.objects if o.type == "MESH" and root_of(o).name.startswith("grup-")]
if not machine:
    raise SystemExit("FLOOR: tidak ada mesh di bawah grup-*")
for o in list(scene.objects):
    if o.type in ("LIGHT", "CAMERA"):
        bpy.data.objects.remove(o, do_unlink=True)
    elif o.type == "MESH" and o not in machine:
        o.hide_render = True

corners = [o.matrix_world @ Vector(c) for o in machine for c in o.bound_box]
xs, ys, zs = [c.x for c in corners], [c.y for c in corners], [c.z for c in corners]
cx, cy, z0 = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, min(zs)
print("FLOOR machine", len(machine), "center", round(cx, 4), round(cy, 4), "floor", round(z0, 4))

bpy.ops.mesh.primitive_plane_add(size=SPAN, location=(cx, cy, z0))
floor = bpy.context.active_object
floor.name = "lantai-panggang"
mat = bpy.data.materials.new("lantai-putih")
mat.use_nodes = True
nodes = mat.node_tree.nodes
bsdf = nodes.get("Principled BSDF")
bsdf.inputs["Base Color"].default_value = (1, 1, 1, 1)
bsdf.inputs["Roughness"].default_value = 1.0
for name in ("Specular IOR Level", "Specular"):
    if name in bsdf.inputs:
        bsdf.inputs[name].default_value = 0.0
img = bpy.data.images.new("lantai-bake", PX, PX, float_buffer=True, is_data=True)
tex = nodes.new("ShaderNodeTexImage")
tex.image = img
nodes.active = tex
floor.data.materials.append(mat)

# Langit seragam untuk AO.
world = scene.world or bpy.data.worlds.new("langit")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes.get("Background")
bg.inputs["Color"].default_value = (1, 1, 1, 1)
bg.inputs["Strength"].default_value = SKY

# Matahari. Ekspor glTF Y-up memetakan Blender (x, y, z) ke three (x, z, -y), jadi three +Z = Blender -Y.
hx, hz = KEY_THREE
h = math.hypot(hx, hz)
el = math.radians(SUN_ELEV)
toward_light = Vector((hx / h * math.cos(el), -hz / h * math.cos(el), math.sin(el)))
sun_data = bpy.data.lights.new("kunci", "SUN")
sun_data.energy = SUN
sun_data.angle = math.radians(SUN_ANGLE)
sun = bpy.data.objects.new("kunci", sun_data)
scene.collection.objects.link(sun)
sun.rotation_euler = (-toward_light).to_track_quat("-Z", "Y").to_euler()

scene.render.engine = "CYCLES"
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = False
bake = scene.render.bake
bake.use_pass_direct = True
bake.use_pass_indirect = True
bake.use_pass_color = False
bake.margin = 0

bpy.ops.object.select_all(action="DESELECT")
floor.select_set(True)
bpy.context.view_layer.objects.active = floor


def run_bake():
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, margin=0)
    a = np.empty(PX * PX * 4, dtype=np.float32)
    img.pixels.foreach_get(a)
    return a.reshape(PX, PX, 4)[:, :, 0].copy()


lit = run_bake()
for o in machine:
    o.hide_render = True
bare = run_bake()

ratio = np.clip(lit / np.maximum(bare, 1e-6), 0.0, 1.0)
# Derau dasar 2 persen dipangkas: bidang terbuka benar-benar 1.
ratio = 1 - np.maximum(0.0, (1 - ratio) - 0.02) / 0.98
# Derau sampel tipis: kotak 3x3 sekali.
pad = np.pad(ratio, 1, mode="edge")
ratio = sum(pad[dy:dy + PX, dx:dx + PX] for dy in range(3) for dx in range(3)) / 9.0
# Tepi bidang ke 1 dengan pudar halus mulai 80 persen dari pusat.
u = np.abs(np.linspace(-1, 1, PX))
edge = np.maximum(u[None, :], u[:, None])
t = np.clip((edge - 0.8) / 0.2, 0, 1)
fade = 1 - t * t * (3 - 2 * t)
ratio = 1 - (1 - ratio) * fade
print("FLOOR darkest", round(float(ratio.min()), 4), "mean", round(float(ratio.mean()), 4))

out_img = bpy.data.images.new("lantai-bayangan", PX, PX, alpha=False)
px = np.repeat(ratio[:, :, None], 4, axis=2)
px[:, :, 3] = 1
out_img.pixels.foreach_set(px.astype(np.float32).ravel())
webp = OUT.lower().endswith(".webp")
out_img.filepath_raw = OUT
out_img.file_format = "WEBP" if webp else "PNG"
out_img.save(quality=82) if webp else out_img.save()
# Baris piksel Blender mulai dari BAWAH (v = 0 di Blender -Y, yaitu three +Z sisi dekat). Dicatat untuk BAKE di studio-floor.ts.
print("FLOOR " + json.dumps({"center": [round(cx, 4), round(-cy, 4)], "y": round(z0, 4), "span": SPAN, "px": PX}))
