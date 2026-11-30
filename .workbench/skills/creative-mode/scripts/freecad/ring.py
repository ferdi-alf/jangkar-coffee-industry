# Template for freecad-model.mjs: one ring, or several standing rings turned around the vertical axis like an
# armillary sphere, a sculpture for a light or holographic scene (references/frontend/asset-tools.md, Templates).
# Run headless:
#   node .workbench/skills/creative-mode/scripts/freecad-model.mjs ring.py --out public/models/rings.glb
# Parameters come from the environment, in millimetres; scale and color belong to the scene:
#   RADIUS=50  TUBE=4 (thickness of the ring)  COUNT=3 (rings)  TILT=0 (degrees each ring leans more than the last)
#   DEFLECTION=0.2
import os

import FreeCAD as App
import Import
import Part

RADIUS = float(os.environ.get("RADIUS", "50"))
TUBE = float(os.environ.get("TUBE", "4"))
COUNT = max(1, int(os.environ.get("COUNT", "3")))
TILT = float(os.environ.get("TILT", "0"))
out = os.environ["OUT_FILE"]

origin = App.Vector(0, 0, 0)
rings = []
for i in range(COUNT):
    ring = Part.makeTorus(RADIUS, TUBE)  # lies flat, around the Z axis
    ring.rotate(origin, App.Vector(1, 0, 0), 90 + i * TILT)  # stand it up, then lean it
    ring.rotate(origin, App.Vector(0, 0, 1), i * 180.0 / COUNT)  # spread the rings around the vertical axis
    rings.append(ring)

# A compound, not a fusion: rings that meet at the same points make a boolean fragile, and a render does not need one solid.
shape = Part.makeCompound(rings)

doc = App.newDocument("model")
obj = doc.addObject("Part::Feature", "Rings")
obj.Shape = shape
doc.recompute()

# Without the GUI nothing triangulates the shape: tessellate before Import.export.
shape.tessellate(float(os.environ.get("DEFLECTION", "0.2")))
Import.export([obj], out)
print("exported", out)
