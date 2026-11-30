# SPDX-License-Identifier: MIT
"""Products shaped like a rounded slab: a phone, a tablet, a card, a packaging box
(references/frontend/asset-tools.md, section Blender). They stand on z = 0 with the front toward -Y.

Parameters (environment variables):
  PRESET    phone (frame, screen, camera bump), tablet (frame, screen), card (printed face), box (printed all round)
  WIDTH, HEIGHT, DEPTH, RADIUS, EDGE   millimetres, to change the preset's size
  HUE       the hue of the body, hex (default #6c4dff)
  SCREEN    an image shown on the screen of a phone or tablet (it glows like a screen); without it the screen is dark glass
  LABEL     an image printed on the face of a card or on a box; without it a plain one-hue print
  MATERIAL  the body material (default painted-metal for devices, plastic-gloss for a card, paper for a box)
  STAGE     none, round, stepped; THEME light or dark
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wb_studio as wb  # noqa: E402

SIZES = {
    "phone": {"WIDTH": 71.5, "HEIGHT": 147.0, "DEPTH": 8.0, "RADIUS": 11.0, "EDGE": 2.4},
    "tablet": {"WIDTH": 178.0, "HEIGHT": 247.0, "DEPTH": 6.1, "RADIUS": 14.0, "EDGE": 2.0},
    "card": {"WIDTH": 85.6, "HEIGHT": 54.0, "DEPTH": 0.76, "RADIUS": 3.2, "EDGE": 0.3},
    "box": {"WIDTH": 80.0, "HEIGHT": 120.0, "DEPTH": 40.0, "RADIUS": 1.2, "EDGE": 0.8},
}
BODY = {"phone": "painted-metal", "tablet": "painted-metal", "card": "plastic-gloss", "box": "paper"}


def face_plate(name, width, height, radius, depth, y, z_center, mat):
    """A thin plate on the front (y < 0) or the back (y > 0) face, with UVs over its whole area."""
    plate = wb.curve_slab(name, [wb.rounded_rect(width, height, radius, steps=8)], 0.2, mat, bevel_mm=0.05)
    plate.rotation_euler = (math.radians(90), 0, 0)
    plate.location = (0, y * wb.MM, z_center * wb.MM)
    wb.apply_transform(plate)
    wb.box_uv(plate)
    return plate


def main():
    wb.reset()
    preset = wb.param("PRESET", "phone")
    if preset not in SIZES:
        raise SystemExit(f"unknown PRESET {preset!r} (phone, tablet, card, box)")
    size = {key: wb.param_float(key, value) for key, value in SIZES[preset].items()}
    w, h, d = size["WIDTH"], size["HEIGHT"], size["DEPTH"]
    color = wb.hue()
    body_mat = wb.material("body", wb.param("MATERIAL", BODY[preset]), color=color)
    parts = []
    if preset == "box":
        label = wb.param("LABEL") or wb.label_image("label", color)
        body_mat = wb.material("body", wb.param("MATERIAL", "printed"), color=color, image=label)
    body = wb.rounded_slab(preset, w, h, d, size["RADIUS"], size["EDGE"], body_mat)
    parts.append(body)
    if preset in ("phone", "tablet"):
        inset = 1.6 if preset == "phone" else 5.0
        screen_img = wb.param("SCREEN")
        screen_mat = wb.material("screen", "screen", image=screen_img, emission=None)
        if screen_img:
            wb.screen_glow(screen_mat)
        parts.append(face_plate("screen", w - 2 * inset, h - 2 * inset, max(size["RADIUS"] - inset, 1.0), d, -d / 2 - 0.11, h / 2, screen_mat))
        if preset == "phone":
            glass = wb.material("lens", "screen")
            bump = face_plate("camera", 27.0, 27.0, 7.5, d, d / 2 + 0.11, h - 18.5, wb.material("bump", wb.param("MATERIAL", BODY[preset]), color=color))
            bump.location.x = -w / 2 * wb.MM + 18.0 * wb.MM
            parts.append(bump)
            for dx, dz in ((-5.6, 5.6), (5.6, -5.6)):
                lens = wb.lathe("lens", [(0, 0), (5.4, 0), (5.9, 0.5), (5.9, 1.6), (5.2, 2.0), (0, 2.05)], [glass], segments=64)
                lens.rotation_euler = (math.radians(-90), 0, 0)
                lens.location = (bump.location.x + dx * wb.MM, (d / 2 + 0.2) * wb.MM, (h - 18.5 + dz) * wb.MM)
                parts.append(lens)
    if preset == "card":
        label = wb.param("LABEL") or wb.label_image("label", color)
        print_mat = wb.material("print", "printed", color=color, image=label)
        parts.append(face_plate("print", w - 0.4, h - 0.4, max(size["RADIUS"] - 0.2, 0.5), d, -d / 2 - 0.11, h / 2, print_mat))
    wb.note(template="shell", preset=preset)
    wb.finish_product(parts, theme=wb.param("THEME", "light"), hue=color, stage_kind=wb.param("STAGE", "none"))


main()
