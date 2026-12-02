"""Peta kedalaman mesin untuk stasiun peta jalur beranda (E2c tahap 4, HubMachine 2.5D).

Membuka roaster-final.blend dengan kamera dan resolusi yang sama dengan still Cycles
(docs/design/assets/roaster-final.png), lalu merender kedalaman sebagai warna: semua material diganti
satu emisi yang nilainya jarak tegak kamera, dipetakan putih = dekat, hitam = jauh, di antara titik
terdekat dan terjauh kotak batas mesin. Penangkap bayangan lantai disembunyikan, jadi alfa hanya mesin.

Tidak dipanggil langsung. tools/blender/export_stills.py hubdepth menjalankannya:
    blender -b tools/blender/out/roaster-final.blend --python tools/blender/hub_depth.py -- <out.png>
"""
import sys

import bpy
from mathutils import Vector

out = sys.argv[sys.argv.index("--") + 1]
scene = bpy.context.scene
cam = scene.camera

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
        print("HUBDEPTH device", backend, [d.name for d in gpus])
        break

# Lantai penangkap bayangan tidak punya kedalaman mesin.
for o in scene.objects:
    if getattr(o, "is_shadow_catcher", False) and o.type == "MESH":
        o.hide_render = True

# Rentang kedalaman dari kotak batas semua mesh yang dirender, di ruang kamera.
inv = cam.matrix_world.inverted()
depths = []
for o in scene.objects:
    if o.type != "MESH" or o.hide_render:
        continue
    for corner in o.bound_box:
        depths.append(-(inv @ (o.matrix_world @ Vector(corner))).z)
near, far = min(depths), max(depths)
print("HUBDEPTH near far", round(near, 4), round(far, 4))

mat = bpy.data.materials.new("hub-depth")
mat.use_nodes = True
nodes, links = mat.node_tree.nodes, mat.node_tree.links
nodes.clear()
camdata = nodes.new("ShaderNodeCameraData")
remap = nodes.new("ShaderNodeMapRange")
remap.inputs["From Min"].default_value = near
remap.inputs["From Max"].default_value = far
remap.inputs["To Min"].default_value = 1.0
remap.inputs["To Max"].default_value = 0.0
emit = nodes.new("ShaderNodeEmission")
outn = nodes.new("ShaderNodeOutputMaterial")
links.new(camdata.outputs["View Z Depth"], remap.inputs["Value"])
links.new(remap.outputs["Result"], emit.inputs["Color"])
links.new(emit.outputs["Emission"], outn.inputs["Surface"])
scene.view_layers[0].material_override = mat

# Nilai linear apa adanya, tanpa kurva tampilan.
vs = scene.view_settings
for name in ("Raw", "Standard"):
    try:
        vs.view_transform = name
        break
    except TypeError:
        continue
vs.look = "None"
vs.exposure = 0.0
vs.gamma = 1.0

scene.cycles.samples = 32
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 0
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "BW"  # 16 bit abu; alfa diambil dari still warna (kamera sama)
scene.render.image_settings.color_depth = "16"
scene.render.filepath = out
bpy.ops.render.render(write_still=True)
print("HUBDEPTH wrote", out)
