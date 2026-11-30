# SPDX-License-Identifier: MIT
"""Dresses a model made elsewhere (a FreeCAD GLB, an OBJ, an STL) for the page: smooth normals with
crisp edges, UVs, and real materials, then the same studio and outputs as the other templates
(references/frontend/asset-tools.md, section Blender). This is the path for forms that need exact
dimensions: model them in FreeCAD, dress them here.

Parameters (environment variables):
  SOURCE     the model file (.glb, .gltf, .obj, .stl); FreeCAD's GLB is in metres already
  MATERIAL   the preset for every part (default aluminium; see wb_studio.PRESETS)
  MATERIALS  "part=preset,part=preset": a preset per part, matched on the part name (case-insensitive)
  HUE        the hue for colored presets (painted-metal, plastic, satin, printed), hex (default #6c4dff)
  ANGLE      edges sharper than this stay crisp, degrees (default 30)
  SCALE      multiplies the model, for files in millimetres use 0.001 (default 1)
  STAGE      none, round, stepped; THEME light or dark
"""
import math
import os
import sys

import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wb_studio as wb  # noqa: E402


def load(path):
    ext = os.path.splitext(path)[1].lower()
    before = set(bpy.data.objects)
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=path)
    elif ext == ".obj":
        bpy.ops.wm.obj_import(filepath=path)
    elif ext == ".stl":
        bpy.ops.wm.stl_import(filepath=path)
    else:
        raise SystemExit(f"SOURCE must be .glb, .gltf, .obj, or .stl, not {ext}")
    return [o for o in bpy.data.objects if o not in before and o.type == "MESH"]


def unwrap(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.remove_doubles(threshold=0.00001)
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.02)
    bpy.ops.object.mode_set(mode="OBJECT")


def main():
    wb.reset()
    source = wb.param("SOURCE")
    if not source or not os.path.exists(source):
        raise SystemExit("set SOURCE to the model file")
    parts = load(source)
    if not parts:
        raise SystemExit(f"{source} holds no mesh")
    scale = wb.param_float("SCALE", 1.0)
    color = wb.hue()
    default = wb.param("MATERIAL", "aluminium")
    mapping = dict(item.split("=", 1) for item in (wb.param("MATERIALS", "") or "").split(",") if "=" in item)
    made = {}
    for obj in parts:
        if scale != 1.0:
            obj.scale = [c * scale for c in obj.scale]
        wb.apply_transform(obj)
        unwrap(obj)
        wb.smooth(obj.data, angle=wb.param_float("ANGLE", 30))
        preset = next((p for key, p in mapping.items() if key.lower() in obj.name.lower()), default)
        if preset not in made:
            made[preset] = wb.material(preset, preset, color=color if wb.PRESETS[preset]["color"] is None else None)
        obj.data.materials.clear()
        obj.data.materials.append(made[preset])
    # Stand the model on z = 0 at the origin, whatever the source's placement.
    lo, hi = wb.bounds(parts)
    for obj in parts:
        obj.location.x -= (lo.x + hi.x) / 2
        obj.location.y -= (lo.y + hi.y) / 2
        obj.location.z -= lo.z
    wb.note(template="dress", source=os.path.basename(source), parts=[o.name for o in parts])
    wb.finish_product(parts, theme=wb.param("THEME", "light"), hue=color, stage_kind=wb.param("STAGE", "none"))


main()
