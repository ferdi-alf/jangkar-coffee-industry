# Template for freecad-model.mjs: a stepped pedestal or stage, the base a product or a sculpture stands on
# in a scene (references/frontend/asset-tools.md, Templates). Run headless:
#   node .workbench/skills/creative-mode/scripts/freecad-model.mjs pedestal.py --out public/models/pedestal.glb
# Parameters come from the environment, in millimetres; scale and color belong to the scene:
#   SHAPE=round|square  TIERS=3  WIDTH=120 (bottom tier)  STEP=16 (width lost per tier)
#   HEIGHT=8 (per tier)  ROUND=1.5 (edge rounding, 0 for sharp)  DEFLECTION=0.2
import os

import FreeCAD as App
import Import
import Part

SHAPE = os.environ.get("SHAPE", "round")
TIERS = int(os.environ.get("TIERS", "3"))
WIDTH = float(os.environ.get("WIDTH", "120"))
STEP = float(os.environ.get("STEP", "16"))
HEIGHT = float(os.environ.get("HEIGHT", "8"))
ROUND = float(os.environ.get("ROUND", "1.5"))
out = os.environ["OUT_FILE"]

tiers = []
for i in range(TIERS):
    width = WIDTH - i * STEP
    if width <= 0:
        break
    z = i * HEIGHT
    if SHAPE == "square":
        tier = Part.makeBox(width, width, HEIGHT, App.Vector(-width / 2, -width / 2, z))
        edges = tier.Edges
    else:
        tier = Part.makeCylinder(width / 2, HEIGHT, App.Vector(0, 0, z))
        edges = [e for e in tier.Edges if isinstance(e.Curve, Part.Circle)]  # not the seam line
    if ROUND > 0:
        try:
            tier = tier.makeFillet(min(ROUND, HEIGHT / 3), edges)
        except Exception:
            pass  # a rounding larger than the tier allows: keep it sharp
    tiers.append(tier)

try:
    shape = tiers[0].fuse(tiers[1:]) if len(tiers) > 1 else tiers[0]
except Exception:
    shape = Part.makeCompound(tiers)  # a render does not need one solid

doc = App.newDocument("model")
obj = doc.addObject("Part::Feature", "Pedestal")
obj.Shape = shape
doc.recompute()

# Without the GUI nothing triangulates the shape: tessellate before Import.export.
shape.tessellate(float(os.environ.get("DEFLECTION", "0.2")))
Import.export([obj], out)
print("exported", out)
