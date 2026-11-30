# SPDX-License-Identifier: MIT
"""Products turned from a side profile, with the details that make them read as real objects
(references/frontend/asset-tools.md, section Blender).

Parameters (environment variables):
  PRESET    can (355 ml: rolled rim, neck, countersunk lid, tab, domed base), bottle (glass with wall
            thickness, crown cap), jar (body and lid), cup (open ceramic cup)
  PROFILE   "r,z;r,z;..." in millimetres from the axis at the bottom to the axis at the top, instead of a preset
  BAND      "i,j": profile points between which the label goes, for PROFILE (presets carry their own)
  HUE       the hue of the label or the cap, hex (default #6c4dff)
  LABEL     an image for the label; without it the template prints a plain one-hue label
  MATERIAL  the body material for PROFILE and jar (see wb_studio.PRESETS)
  STAGE     none, round, stepped; THEME light or dark; SEGMENTS (default 128)
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wb_studio as wb  # noqa: E402

CAN_BODY = [
    (0, 9.5), (8, 9.0), (14, 7.6), (19, 5.0), (22.5, 2.2), (24.2, 0.6), (25.4, 0.0), (26.6, 0.4),
    (28.6, 2.0), (30.8, 4.6), (32.3, 7.2), (32.9, 9.2), (33.0, 10.0), (33.0, 104.0),
    (32.6, 106.6), (31.4, 109.6), (29.6, 112.8), (28.2, 115.4), (27.5, 117.2), (27.4, 118.2),
    (27.7, 119.3), (28.0, 120.6), (27.8, 121.6), (27.2, 122.1), (26.6, 121.8), (26.3, 120.8),
    (25.9, 119.0), (25.4, 117.6), (24.9, 117.4), (24.4, 117.9), (24.0, 118.3), (0, 118.3),
]
BOTTLE_GLASS = [
    (0, 2.5), (14, 2.0), (24, 0.8), (28.4, 0.0), (29.6, 0.8), (30.0, 3.0), (30.0, 30.0), (30.0, 105.0),
    (30.0, 112.0), (29.4, 122.0), (26.8, 134.0), (21.5, 148.0), (16.0, 162.0), (13.4, 172.0),
    (12.9, 182.0), (13.0, 190.0), (14.2, 191.0), (14.4, 193.5), (13.6, 195.0), (10.6, 195.2),
    (10.2, 193.0), (10.1, 182.0), (10.6, 172.0), (13.2, 162.0), (18.7, 148.0), (24.0, 134.0),
    (26.6, 122.0), (27.4, 112.0), (27.4, 6.0), (26.0, 4.6), (14.0, 5.4), (0, 5.8),
]
BOTTLE_CAP = [(0, 191.2), (15.0, 191.2), (15.5, 192.0), (15.4, 197.4), (14.6, 199.0), (12.8, 199.6), (0, 199.7)]
JAR_BODY = [(0, 0.6), (30, 0.4), (34, 0.0), (35.4, 0.8), (36.0, 3.0), (36.0, 6.0), (36.0, 36.0), (35.6, 38.6), (33.6, 40.2), (33.0, 41.5), (0, 41.5)]
JAR_LID = [(0, 40.4), (36.9, 40.4), (37.6, 41.0), (37.8, 42.2), (37.8, 51.4), (37.2, 52.8), (35.8, 53.4), (0, 53.5)]
CUP = [
    (0, 0.0), (23.0, 0.0), (24.6, 0.6), (25.4, 2.2), (26.0, 6.0), (27.4, 20.0), (32.0, 72.0), (33.6, 88.0),
    (34.3, 90.2), (34.0, 91.2), (33.2, 91.3), (32.4, 89.6), (30.8, 72.0), (24.6, 9.0), (22.0, 7.4), (0, 7.2),
]


def label_material(color):
    image = wb.param("LABEL")
    img = image if image else wb.label_image("label", color)
    return wb.material("label", "printed", color=color, image=img)


def can(color):
    aluminium = wb.material("aluminium", "aluminium")
    body = wb.lathe("can", CAN_BODY, [aluminium, label_material(color)], segments=wb.param_int("SEGMENTS", 128), band=(12, 13))
    # The stay-on tab: a rounded plate with a finger hole, riveted at the centre of the lid.
    tab_mat = wb.material("tab", "aluminium")
    tab = wb.curve_slab("tab", [wb.rounded_rect(11.5, 21.0, 4.6, cy=-5.0), wb.ellipse(3.3, 5.0, cy=-8.2)], 0.7, tab_mat)
    tab.location = (0, 0, 118.3 * wb.MM + 0.0006)
    rivet = wb.lathe("rivet", [(0, 0), (2.2, 0), (2.4, 0.3), (2.2, 0.8), (0, 0.9)], [tab_mat], segments=48)
    rivet.location = (0, 0, 118.3 * wb.MM)
    return [body, tab, rivet]


def bottle(color):
    glass_tint = "#" + "".join(f"{int(255 * (0.82 + 0.18 * c)):02x}" for c in wb.hex_rgb(color, linear=False))
    glass = wb.material("glass", "glass", color=glass_tint)
    body = wb.lathe("bottle", BOTTLE_GLASS, [glass, label_material(color)], segments=wb.param_int("SEGMENTS", 128), band=(6, 7))
    cap = wb.lathe("cap", BOTTLE_CAP, [wb.material("cap", "painted-metal", color=color)], segments=96)
    return [body, cap]


def jar(color):
    body_mat = wb.material("jar", wb.param("MATERIAL", "frosted-glass"))
    body = wb.lathe("jar", JAR_BODY, [body_mat, label_material(color)], segments=wb.param_int("SEGMENTS", 128), band=(5, 6))
    lid = wb.lathe("lid", JAR_LID, [wb.material("lid", "painted-metal", color=color)], segments=128)
    return [body, lid]


def cup(color):
    ceramic = wb.material("cup", wb.param("MATERIAL", "ceramic"))
    return [wb.lathe("cup", CUP, [ceramic, label_material(color)], segments=wb.param_int("SEGMENTS", 128), band=(5, 6))]


def custom(color):
    points = [tuple(float(x) for x in p.split(",")) for p in wb.param("PROFILE").split(";") if p.strip()]
    band = tuple(int(i) for i in wb.param("BAND").split(",")) if wb.param("BAND") else None
    body_mat = wb.material("body", wb.param("MATERIAL", "ceramic"), color=color)
    return [wb.lathe("product", points, [body_mat, label_material(color)], segments=wb.param_int("SEGMENTS", 128), band=band)]


def main():
    wb.reset()
    color = wb.hue()
    preset = wb.param("PRESET", "can")
    builders = {"can": can, "bottle": bottle, "jar": jar, "cup": cup}
    if wb.param("PROFILE"):
        parts = custom(color)
    elif preset in builders:
        parts = builders[preset](color)
    else:
        raise SystemExit(f"unknown PRESET {preset!r} (can, bottle, jar, cup) and no PROFILE")
    wb.note(template="turned", preset=None if wb.param("PROFILE") else preset)
    wb.finish_product(parts, theme=wb.param("THEME", "light"), hue=color, stage_kind=wb.param("STAGE", "none"))


main()
