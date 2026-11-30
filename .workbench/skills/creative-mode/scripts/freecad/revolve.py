# Template for freecad-model.mjs: a solid turned around the vertical axis from a side profile, for cans,
# bottles, vases, cups, and lamp shapes (references/frontend/asset-tools.md, Templates). Run headless:
#   node .workbench/skills/creative-mode/scripts/freecad-model.mjs revolve.py --out public/models/can.glb
# Parameters come from the environment, in millimetres; scale and color belong to the scene:
#   PRESET=can|bottle|vase|cup  or  PROFILE="r,z;r,z;..." (the outline from bottom to top, radius above 0)
#   SMOOTH=1 (a spline through the points) or 0 (straight segments); each preset has its own default.
#   A spline through few, far-apart points bulges between them: smooth only dense, curved profiles.
#   DEFLECTION=0.15
import os

import FreeCAD as App
import Import
import Part

PRESETS = {  # profile, smooth
    "can": ("28,0;33,4;33,108;29,118;27,122", False),
    "bottle": ("32,0;34,4;34,150;33,157;30,165;25,174;19,183;15,191;13,198;13,224;14,228", False),
    "vase": ("26,0;40,30;46,62;34,108;22,138;26,150", True),
    "cup": ("30,0;34,3;44,92;45,95", False),
}
preset_profile, preset_smooth = PRESETS.get(os.environ.get("PRESET", "can"), PRESETS["can"])
PROFILE = os.environ.get("PROFILE") or preset_profile
SMOOTH = os.environ.get("SMOOTH", "1" if preset_smooth else "0") == "1"
out = os.environ["OUT_FILE"]

points = [tuple(float(v) for v in pair.split(",")) for pair in PROFILE.split(";") if pair.strip()]
if len(points) < 2 or any(r <= 0 for r, _ in points):
    raise SystemExit("PROFILE needs two or more r,z points with a radius above 0")

# The outline lies in the XZ plane: x is the radius, z the height.
outline = [App.Vector(r, 0, z) for r, z in points]
bottom = App.Vector(0, 0, points[0][1])
top = App.Vector(0, 0, points[-1][1])
if SMOOTH and len(outline) >= 3:
    spline = Part.BSplineCurve()
    spline.interpolate(outline)
    side = [spline.toShape()]
else:
    side = Part.makePolygon(outline).Edges
edges = [Part.makeLine(bottom, outline[0]), *side, Part.makeLine(outline[-1], top), Part.makeLine(top, bottom)]
face = Part.Face(Part.Wire(edges))
shape = face.revolve(App.Vector(0, 0, 0), App.Vector(0, 0, 1), 360)

doc = App.newDocument("model")
obj = doc.addObject("Part::Feature", "Revolve")
obj.Shape = shape
doc.recompute()

# Without the GUI nothing triangulates the shape: tessellate before Import.export.
shape.tessellate(float(os.environ.get("DEFLECTION", "0.15")))
Import.export([obj], out)
print("exported", out)
