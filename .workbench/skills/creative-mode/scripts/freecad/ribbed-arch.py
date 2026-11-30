# Example model for freecad-model.mjs: a ribbed arch, the kind of architectural form a light scene
# can hold (references/frontend/cinematic-layer.md, 3D element). Run headless:
#   node .workbench/skills/creative-mode/scripts/freecad-model.mjs ribbed-arch.py --out public/models/arch.glb
# Shape parameters come from the environment so one script makes variants; the export path from OUT_FILE.
import os

import FreeCAD as App
import Import
import Part

RIBS = int(os.environ.get("RIBS", "14"))
RADIUS = float(os.environ.get("RADIUS", "60"))  # mm in FreeCAD; scale in the scene, not here
THICKNESS = float(os.environ.get("THICKNESS", "2.2"))
SPACING = float(os.environ.get("SPACING", "5.5"))
out = os.environ["OUT_FILE"]

doc = App.newDocument("model")
ribs = [
    # one rib: half a thin torus standing on the ground, offset along Y to make the arch deep
    Part.makeTorus(RADIUS, THICKNESS, App.Vector(0, i * SPACING, 0), App.Vector(0, 1, 0), 0, 180)
    for i in range(RIBS)
]
shape = ribs[0].fuse(ribs[1:]) if len(ribs) > 1 else ribs[0]
obj = doc.addObject("Part::Feature", "Arch")
obj.Shape = shape
doc.recompute()

# Without the GUI nothing triangulates the shape, and Import.export would write a glTF without a mesh.
# Tessellate first: a smaller deflection gives a smoother, heavier model.
shape.tessellate(float(os.environ.get("DEFLECTION", "0.3")))

# Import.export writes glTF, GLB, STEP, and more without the GUI (ImportGui needs it).
Import.export([obj], out)
print("exported", out)
