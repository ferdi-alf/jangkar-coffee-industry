# SPDX-License-Identifier: MIT
"""A seamless abstract background loop in one hue, rendered to video with its poster
(references/frontend/asset-tools.md, section Blender; the cinematic video backgrounds of GetLayers-style
pages). Every motion is a whole number of cycles over the loop, so the last frame flows into the first.

Parameters (environment variables):
  KIND      ribbons (a few wide satin ribbons), waves (a field of thin ribbons), orbs (glass spheres
            drifting), rings (nested rings turning)
  HUE       the hue, hex (default #6c4dff); THEME dark (default) or light
  SECONDS   loop length (default 8); FPS (default 30); SIZE "1920x1080" (default; HD before small files)
  ENGINE    eevee (default, fast) or cycles; SAMPLES (default 32 for eevee, 24 for cycles)
  SEED      changes the arrangement (default 7)

Outputs: OUT_VIDEO (.webm as VP9, .mp4 as H.264; give both for every browser) and OUT_POSTER (the first
frame, .png or .webp), which the page shows before the video plays and under reduced motion.
"""
import math
import os
import random
import shutil
import sys
import tempfile

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wb_studio as wb  # noqa: E402


def tints(color, n, theme):
    base = wb.hex_rgb(color, linear=False)
    out = []
    for i in range(n):
        t = i / max(n - 1, 1)
        rgb = wb.mix(wb.mix(base, (0, 0, 0), 0.35), (1, 1, 1), 0.45 * t) if theme == "dark" else wb.mix(base, (1, 1, 1), 0.05 + 0.45 * t)
        out.append("#" + "".join(f"{int(c * 255):02x}" for c in rgb))
    return out


def ribbon(name, points, width, tilt, mat):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.extrude = width / 2
    curve.resolution_u = 24
    spline = curve.splines.new("BEZIER")
    spline.use_smooth = True  # flat shading shows the facets of the band
    spline.bezier_points.add(len(points) - 1)
    for i, (bp, co) in enumerate(zip(spline.bezier_points, points)):
        bp.co = co
        bp.handle_left_type = bp.handle_right_type = "AUTO"
        bp.tilt = tilt * math.sin(i * 1.3)
    curve.materials.append(mat)
    return wb.link(bpy.data.objects.new(name, curve))


def key(obj, frame, location=None, rotation=None):
    if location is not None:
        obj.location = location
        obj.keyframe_insert("location", frame=frame)
    if rotation is not None:
        obj.rotation_euler = rotation
        obj.keyframe_insert("rotation_euler", frame=frame)


def build(kind, color, theme, frames, rnd):
    objects, motions = [], []
    if kind in ("ribbons", "waves"):
        count = 4 if kind == "ribbons" else 14
        colors = tints(color, count, theme)
        for i in range(count):
            mat = wb.material(f"ribbon{i}", "satin", color=colors[i])
            y = (i - count / 2) * (0.42 if kind == "ribbons" else 0.09)
            pts = [Vector((x, y + 0.08 * math.sin(x * 2 + i), 0.35 * math.sin(x * 1.4 + i * 0.6))) for x in [-2.6 + 0.65 * k for k in range(9)]]
            obj = ribbon(f"ribbon{i}", pts, 0.38 if kind == "ribbons" else 0.05, 0.3, mat)  # a gentle twist; more folds the band through itself
            obj.rotation_euler = (math.radians(rnd.uniform(-12, 12)), 0, math.radians(rnd.uniform(-18, 18)))
            objects.append(obj)
            motions.append((obj, Vector(obj.location), Vector(obj.rotation_euler), rnd.uniform(0, 2 * math.pi), 0.12 if kind == "ribbons" else 0.05))
    elif kind == "orbs":
        colors = tints(color, 7, theme)
        for i in range(7):
            # Glass refracts cleanly only in Cycles; EEVEE shows square artifacts on it (2026-11-10).
            glassy = wb.param("ENGINE", "eevee").lower() == "cycles"
            mat = wb.material(f"orb{i}", ("glass" if i % 2 else "frosted-glass") if glassy else ("chrome" if i % 2 else "satin"), color=colors[i])
            r = rnd.uniform(0.18, 0.42)
            obj = wb.lathe(f"orb{i}", [(r * math.sin(a) / wb.MM, -r * math.cos(a) / wb.MM) for a in [math.pi * k / 32 for k in range(33)]], [mat], segments=64)
            obj.location = (rnd.uniform(-1.8, 1.8), rnd.uniform(-0.4, 0.6), rnd.uniform(-0.8, 0.8))
            objects.append(obj)
            motions.append((obj, Vector(obj.location), Vector(obj.rotation_euler), rnd.uniform(0, 2 * math.pi), 0.22))
    elif kind == "rings":
        colors = tints(color, 4, theme)
        for i in range(4):
            mat = wb.material(f"ring{i}", "chrome" if i % 2 else "satin", color=colors[i])
            big, tube = 0.55 + 0.28 * i, 0.035
            profile = [(big / wb.MM + tube / wb.MM * math.cos(a), tube / wb.MM * math.sin(a)) for a in [2 * math.pi * k / 24 for k in range(25)]]
            obj = wb.lathe(f"ring{i}", profile, [mat], segments=128)
            objects.append(obj)
            motions.append((obj, Vector(obj.location), Vector((math.radians(70 - 12 * i), math.radians(15 * i), 0)), i * 0.8, "turn"))
    else:
        raise SystemExit(f"unknown KIND {kind!r} (ribbons, waves, orbs, rings)")
    for f in range(1, frames + 1):
        phase = 2 * math.pi * (f - 1) / frames
        for i, (obj, loc, rot, offset, amount) in enumerate(motions):
            if amount == "turn":
                # One whole turn per loop around a tilted axis: the end matches the start.
                key(obj, f, rotation=(rot.x, rot.y, phase * (1 if i % 2 else -1) + offset))
            else:
                key(obj, f,
                    location=loc + Vector((amount * math.sin(phase + offset), amount * 0.6 * math.sin(2 * phase + offset), amount * math.cos(phase + offset))),
                    rotation=rot + Vector((0.12 * math.sin(phase + offset), 0.08 * math.cos(phase + offset), 0.1 * math.sin(phase + 2 * offset))))
    return objects


def main():
    scene = wb.reset()
    kind = wb.param("KIND", "ribbons")
    color = wb.hue()
    theme = wb.param("THEME", "dark")
    fps = wb.param_int("FPS", 30)
    frames = max(2, round(wb.param_float("SECONDS", 8) * fps))
    width, height = (int(v) for v in wb.param("SIZE", "1920x1080").lower().split("x"))
    rnd = random.Random(wb.param_int("SEED", 7))
    scene.render.fps = fps
    scene.frame_start, scene.frame_end = 1, frames
    objects = build(kind, color, theme, frames, rnd)

    world = bpy.data.worlds.new("loop")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    base = wb.hex_rgb(color)
    bg.inputs["Color"].default_value = (*(wb.mix((0.002, 0.002, 0.003), base, 0.025) if theme == "dark" else wb.mix((0.92, 0.92, 0.94), base, 0.06)), 1)
    bg.inputs["Strength"].default_value = 1.0
    # A key light that sweeps once per loop, so highlights travel across the forms.
    sweep = wb.area_light("sweep", 1.2, 1400, Vector((0, -3, 2)), Vector((0, 0, 0)), wb.mix((1, 1, 1), base, 0.15))
    wb.area_light("rim", 2.0, 900, Vector((0, 3, 1.5)), Vector((0, 0, 0)), wb.mix((1, 1, 1), base, 0.5))
    for f in range(1, frames + 1):
        phase = 2 * math.pi * (f - 1) / frames
        sweep.location = (3 * math.sin(phase), -3, 1.6 + 0.6 * math.cos(phase))
        sweep.keyframe_insert("location", frame=f)
        wb.look_at(sweep, Vector((0, 0, 0)))
        sweep.keyframe_insert("rotation_euler", frame=f)

    cam_data = bpy.data.cameras.new("camera")
    cam_data.lens = 50
    cam_data.dof.use_dof = True
    cam_data.dof.focus_distance = 6.2
    cam_data.dof.aperture_fstop = wb.param_float("FSTOP", 5.6)
    cam = wb.link(bpy.data.objects.new("camera", cam_data))
    cam.location = (0, -6.2, 0.6)
    wb.look_at(cam, Vector((0, 0, 0)))
    scene.camera = cam

    wb.resolution(width, height)
    os.environ.setdefault("VIEW", "agx")
    if wb.param("ENGINE", "eevee").lower() == "cycles":
        wb.use_cycles(samples=wb.param_int("SAMPLES", 24), transparent=False)
    else:
        # Screen-space ray tracing leaves grain on satin at loop sample counts; probes give clean reflections.
        wb.use_eevee(samples=wb.param_int("SAMPLES", 48), raytracing=wb.param("RAYTRACING", "0") == "1")
    work = tempfile.mkdtemp(prefix="wb-loop-")
    scene.render.filepath = os.path.join(work, "f####")
    wb.image_format("f.png", scene.render.image_settings)
    scene.render.image_settings.color_mode = "RGB"
    bpy.ops.render.render(animation=True)
    made = sorted(os.path.join(work, f) for f in os.listdir(work) if f.endswith(".png"))
    if len(made) != frames:
        raise RuntimeError(f"rendered {len(made)} of {frames} frames")
    videos = wb.outputs("OUT_VIDEO")
    if videos:
        wb.encode_video(made, fps, videos)
    for poster in wb.outputs("OUT_POSTER"):
        if poster.lower().endswith(".png"):
            shutil.copyfile(made[0], poster)
        else:
            img = bpy.data.images.load(made[0])
            img.pixels[0]  # loads the pixels; an image saved before that has no data
            img.filepath_raw = poster
            img.file_format = "WEBP" if poster.lower().endswith(".webp") else "JPEG"
            img.save()
    shutil.rmtree(work, ignore_errors=True)
    wb.note(template="loop", kind=kind, seconds=frames / fps, fps=fps, size=f"{width}x{height}", objects=len(objects))
    wb.write_meta()


main()
