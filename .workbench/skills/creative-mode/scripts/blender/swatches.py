# SPDX-License-Identifier: MIT
"""One bevelled sample part per close-range material preset, to judge them side by side
(references/frontend/asset-tools.md, section Blender; taste profile L-15).

Blocks stand in a row on z = 0; polished-steel is a short pipe so its heat tint runs along the length.

Parameters (environment variables):
  PRESETS   comma-separated presets (default: wrinkle-paint,cast-aluminium,brushed-metal,polished-steel,carbon-weave,black-anodized)
  BAKE      map size in pixels for the baked detail (default 2048; 512 for a quick sheet)
  HEAT      1 adds the heat tint to polished-steel (default 1)
  HUE       the hue of wrinkle-paint, hex (default #c8202a, a red)
  BEVEL     the edge bevel in millimetres, 0.6 to 1 (default 0.8)
"""
import os
import sys

import bmesh
import bpy

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wb_studio as wb  # noqa: E402

DEFAULT = "wrinkle-paint,cast-aluminium,brushed-metal,polished-steel,carbon-weave,black-anodized"


def block(name, mat, w=40.0, h=26.0, d=18.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(w * wb.MM, d * wb.MM, h * wb.MM), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(0, 0, h * wb.MM / 2), verts=bm.verts)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    return wb.link(bpy.data.objects.new(name, mesh))


def main():
    wb.reset()
    presets = [p.strip() for p in wb.param("PRESETS", DEFAULT).split(",") if p.strip()]
    for p in presets:
        if p not in wb.PRESETS:
            raise SystemExit(f"unknown preset {p!r}")
    size = wb.param_int("BAKE", 2048)
    heat = wb.param("HEAT", "1") == "1"
    color = wb.hue(wb.param("HUE", "#c8202a"))
    bevel = wb.param_float("BEVEL", 0.8)
    parts = []
    for i, preset in enumerate(presets):
        mat = wb.material(preset, preset, color=color if preset == "wrinkle-paint" else None, bake=size, heat=heat)
        if preset == "polished-steel":
            obj = wb.lathe(preset, [(0, 0), (11, 0), (11, 60), (0, 60)], [mat], segments=96)
        else:
            obj = block(preset, mat)
        wb.bevel_edges(obj, width_mm=bevel)
        wb.detail_uv(obj)
        obj.location.x = (i - (len(presets) - 1) / 2) * 52 * wb.MM
        wb.apply_transform(obj)
        parts.append(obj)
    wb.note(template="swatches", presets=presets, bake=size, bevel_mm=bevel)
    wb.finish_product(parts, theme=wb.param("THEME", "dark"), hue=color, stage_kind="none")


main()
