# Template for freecad-model.mjs: a rounded slab, the shell of a phone, a tablet, a card, a speaker, or a
# product box (references/frontend/asset-tools.md, Templates). Run headless:
#   node .workbench/skills/creative-mode/scripts/freecad-model.mjs rounded-shell.py --out public/models/phone.glb
# Parameters come from the environment, in millimetres; scale, color, and the screen texture belong to the scene:
#   WIDTH=75  HEIGHT=150  DEPTH=8  RADIUS=11 (corners seen from the front)  EDGE=2.5 (front and back edges, 0 for sharp)
#   DEFLECTION=0.15
import os

import FreeCAD as App
import Import
import Part

WIDTH = float(os.environ.get("WIDTH", "75"))
HEIGHT = float(os.environ.get("HEIGHT", "150"))
DEPTH = float(os.environ.get("DEPTH", "8"))
RADIUS = float(os.environ.get("RADIUS", "11"))
EDGE = float(os.environ.get("EDGE", "2.5"))
out = os.environ["OUT_FILE"]

box = Part.makeBox(WIDTH, HEIGHT, DEPTH, App.Vector(-WIDTH / 2, -HEIGHT / 2, -DEPTH / 2))
# The four edges that run from front to back make the corners seen from the front.
corners = [e for e in box.Edges if abs(e.Vertexes[0].Point.z - e.Vertexes[1].Point.z) > 1e-6]
shape = box
if RADIUS > 0:
    shape = box.makeFillet(min(RADIUS, WIDTH / 2 - 0.1, HEIGHT / 2 - 0.1), corners)
if EDGE > 0:
    # Then round the outline of the front and the back face.
    rims = [e for e in shape.Edges if all(abs(abs(v.Point.z) - DEPTH / 2) < 1e-6 for v in e.Vertexes)]
    try:
        shape = shape.makeFillet(min(EDGE, DEPTH / 2 - 0.1), rims)
    except Exception:
        pass  # a rounding larger than the depth allows: keep the sharp rim

doc = App.newDocument("model")
obj = doc.addObject("Part::Feature", "Shell")
obj.Shape = shape
doc.recompute()

# Without the GUI nothing triangulates the shape: tessellate before Import.export.
shape.tessellate(float(os.environ.get("DEFLECTION", "0.15")))
Import.export([obj], out)
print("exported", out)
