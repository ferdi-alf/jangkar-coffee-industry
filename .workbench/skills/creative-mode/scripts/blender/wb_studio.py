# SPDX-License-Identifier: MIT
"""Shared studio for the workbench Blender templates (references/frontend/asset-tools.md, section Blender).

The runner (blender-model.mjs) copies this folder to a temporary place and runs one template with
`blender -b --factory-startup`; templates import this module. Parameters are environment variables:
sizes are millimetres in the parameters and metres in the scene, like glTF. Outputs come in as
OUT_GLB, OUT_STILL, OUT_VIDEO (paths separated by ";"), OUT_POSTER, OUT_PREVIEW, OUT_SEQUENCE (a folder of
numbered frames), and OUT_META, where
the template writes what it used (engine, device, samples) for the provenance file.

This file and the templates are MIT licensed (compatible with Blender's GPL). What they render or
export belongs to the project.
"""
import json
import math
import os
import re
import shutil
import tempfile

import bpy
from mathutils import Matrix, Vector

MM = 0.001


# ---------------------------------------------------------------- parameters

def param(name, default=None):
    value = os.environ.get(name)
    return default if value in (None, "") else value


def param_float(name, default):
    return float(param(name, default))


def param_int(name, default):
    return int(float(param(name, default)))


def hue(default="#6c4dff"):
    """The palette hue from HUE. Not COLOR: npm sets COLOR=1 for every script it runs."""
    value = param("HUE", default)
    if not re.fullmatch(r"#?[0-9a-fA-F]{6}", value):
        raise SystemExit(f"HUE must be a hex color such as #6c4dff, not {value!r}")
    return value if value.startswith("#") else "#" + value


def outputs(name):
    return [p for p in (param(name, "") or "").split(";") if p]


META = {}


def note(**kwargs):
    META.update(kwargs)


def write_meta():
    META["blender"] = bpy.app.version_string
    path = param("OUT_META")
    if path:
        with open(path, "w", encoding="utf-8") as f:
            json.dump(META, f, indent=2)


# ---------------------------------------------------------------- scene and color

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0
    return scene


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def hex_rgb(value, linear=True):
    """'#6c4dff' to an RGB tuple; linear for Blender colors, sRGB for images."""
    value = value.lstrip("#")
    rgb = [int(value[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(srgb_to_linear(c) for c in rgb) if linear else tuple(rgb)


def mix(a, b, t):
    return tuple(x + (y - x) * t for x, y in zip(a, b))


# ---------------------------------------------------------------- materials

# Physically plausible starting points (references/frontend/asset-tools.md, material classes).
PRESETS = {
    "aluminium": {"class": "metal", "color": "#c8ccd2", "metallic": 1.0, "roughness": 0.26, "anisotropic": 0.35},
    "painted-metal": {"class": "metal", "color": None, "metallic": 1.0, "roughness": 0.3, "coat": 0.6},
    "chrome": {"class": "metal", "color": "#e8eaee", "metallic": 1.0, "roughness": 0.06},
    "glass": {"class": "glass", "color": "#ffffff", "metallic": 0.0, "roughness": 0.02, "transmission": 1.0, "ior": 1.45},
    "frosted-glass": {"class": "glass", "color": "#ffffff", "metallic": 0.0, "roughness": 0.32, "transmission": 1.0, "ior": 1.45},
    "plastic-gloss": {"class": "plastic", "color": None, "metallic": 0.0, "roughness": 0.18, "coat": 0.5},
    "plastic-matte": {"class": "plastic", "color": None, "metallic": 0.0, "roughness": 0.58},
    "printed": {"class": "paint", "color": None, "metallic": 0.0, "roughness": 0.42, "coat": 1.0, "coat_roughness": 0.04},
    "satin": {"class": "plastic", "color": None, "metallic": 0.0, "roughness": 0.34, "coat": 0.25},
    "ceramic": {"class": "ceramic", "color": "#f2f0ec", "metallic": 0.0, "roughness": 0.24, "coat": 0.6},
    "paper": {"class": "paper", "color": "#f4f1ea", "metallic": 0.0, "roughness": 0.78},
    "rubber": {"class": "plastic", "color": "#1c1c1f", "metallic": 0.0, "roughness": 0.86},
    "screen": {"class": "coated", "color": "#05060a", "metallic": 0.0, "roughness": 0.05, "coat": 1.0},
    # Close-range materials (taste profile L-15, FB-0031). `detail` names what bake_detail() paints into maps
    # (procedural nodes do not export to glTF); `tile_mm` is the real size one tile of the maps covers.
    "wrinkle-paint": {"class": "paint", "color": None, "metallic": 0.0, "roughness": 0.42, "coat": 0.35, "detail": "wrinkle", "tile_mm": 40.0, "strength": 0.016},
    "cast-aluminium": {"class": "metal", "color": "#b9bcc0", "metallic": 1.0, "roughness": 0.42, "detail": "sand", "tile_mm": 30.0, "strength": 0.008},
    "brushed-metal": {"class": "metal", "color": "#c9ccd1", "metallic": 1.0, "roughness": 0.28, "anisotropic": 0.7, "detail": "streaks", "tile_mm": 40.0, "strength": 0.01},
    "polished-steel": {"class": "metal", "color": "#d4d6da", "metallic": 1.0, "roughness": 0.1, "detail": "heat"},
    "carbon-weave": {"class": "coated", "color": "#121316", "metallic": 0.0, "roughness": 0.3, "coat": 1.0, "coat_roughness": 0.03, "detail": "twill", "tile_mm": 24.0, "strength": 0.05},
    "black-anodized": {"class": "metal", "color": "#1d1f22", "metallic": 1.0, "roughness": 0.35, "detail": None},
}


def _input(node, *names):
    for name in names:
        if name in node.inputs:
            return node.inputs[name]
    return None


def material(name, preset, color=None, image=None, emission=None, bake=None, heat=False):
    """A Principled BSDF material from a preset; `color` is a hex string, `image` a file path.

    `bake` (a size in pixels, 2048 for a main part) paints the preset's `detail` into image maps through
    bake_detail(); `heat` adds the heat tint to polished-steel."""
    spec = PRESETS[preset]
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    nodes = mat.node_tree.nodes
    bsdf = nodes.get("Principled BSDF")
    base = hex_rgb(color or spec.get("color") or "#9a9aa2")
    _input(bsdf, "Base Color").default_value = (*base, 1.0)
    mat.diffuse_color = (*base, 1.0)
    _input(bsdf, "Metallic").default_value = spec["metallic"]
    _input(bsdf, "Roughness").default_value = spec["roughness"]
    for key, names in (
        ("transmission", ("Transmission Weight", "Transmission")),
        ("coat", ("Coat Weight", "Clearcoat")),
        ("coat_roughness", ("Coat Roughness",)),
        ("anisotropic", ("Anisotropic",)),
        ("ior", ("IOR",)),
    ):
        if key in spec and _input(bsdf, *names) is not None:
            _input(bsdf, *names).default_value = spec[key]
    if image:
        tex = nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(image) if isinstance(image, str) else image
        mat.node_tree.links.new(tex.outputs["Color"], _input(bsdf, "Base Color"))
    if emission is not None:
        _input(bsdf, "Emission Color", "Emission").default_value = (*hex_rgb(emission[0]), 1.0)
        _input(bsdf, "Emission Strength").default_value = emission[1]
    if spec.get("transmission"):
        # EEVEE needs these to refract; Cycles ignores them.
        for attr, value in (("surface_render_method", "DITHERED"), ("use_raytrace_refraction", True), ("use_screen_refraction", True)):
            if hasattr(mat, attr):
                try:
                    setattr(mat, attr, value)
                except (TypeError, AttributeError):
                    pass
    mat["wb_class"] = spec["class"]
    if bake and spec.get("detail"):
        bake_detail(mat, preset, size=int(bake), base=color or spec.get("color"), heat=heat)
    return mat


def screen_glow(mat, strength=None):
    """Lets the image of a screen material glow (glTF emissiveTexture), so a phone or tablet shows its UI."""
    nodes = mat.node_tree.nodes
    tex = next((n for n in nodes if n.type == "TEX_IMAGE"), None)
    bsdf = nodes.get("Principled BSDF")
    if tex is None or bsdf is None:
        return mat
    mat.node_tree.links.new(tex.outputs["Color"], _input(bsdf, "Emission Color", "Emission"))
    _input(bsdf, "Emission Strength").default_value = param_float("EMISSION", 1.0) if strength is None else strength
    return mat


def label_image(name, color, width=1024, height=512, accent=None):
    """A plain printed label in one hue when no LABEL image is given: a deep field, a lighter band, a thin line."""
    import numpy as np

    deep = np.array(hex_rgb(color, linear=False))
    light = np.minimum(deep + (1 - deep) * 0.55, 1)
    line = np.array(hex_rgb(accent, linear=False)) if accent else np.minimum(deep + (1 - deep) * 0.85, 1)
    v = np.linspace(0, 1, height)[:, None]
    field = np.where((v > 0.38) & (v < 0.62), light, deep).reshape(height, 1, 3)
    field = np.where(((v > 0.645) & (v < 0.66)).reshape(height, 1, 1), line, field)
    pixels = np.ones((height, width, 4), dtype=np.float32)
    pixels[:, :, :3] = np.broadcast_to(field, (height, width, 3))
    img = bpy.data.images.new(name, width, height, alpha=False)
    img.colorspace_settings.name = "sRGB"
    if img.is_float:
        # A float buffer holds scene-linear values: convert, or the label prints lighter than its hue.
        rgb = pixels[:, :, :3]
        pixels[:, :, :3] = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    img.pixels.foreach_set(pixels.ravel())
    img.pack()
    return img


# ---------------------------------------------------------------- baked detail (taste profile L-15)
#
# Close-range detail (wrinkle paint, cast sand, brushed streaks, a carbon twill, a heat tint) is made with numpy
# as tileable maps and wired to the Principled BSDF as image textures: procedural Blender nodes do not export to
# glTF, so everything that must survive the GLB is an image. 2048 px for the main parts (512 for tests and
# sheets); on the web compress the normal map with KTX2 and UASTC (references/frontend/asset-tools.md).

def _smoothstep(edge0, edge1, x):
    import numpy as np

    t = np.clip((x - edge0) / (edge1 - edge0), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def _spectral_noise(n, rng, f0=None, width=None, power=1.0, stretch=(1.0, 1.0)):
    """Tileable noise in 0..1 from filtered white noise. `f0` and `width` (cycles per tile) make a band;
    otherwise the spectrum falls as 1/f**power. `stretch` = (along u, along v) lengthens the grain along one
    axis: a large stretch on u gives streaks that run along u."""
    import numpy as np

    fy = np.fft.fftfreq(n)[:, None] * n
    fx = np.fft.fftfreq(n)[None, :] * n
    f = np.sqrt((fx * stretch[0]) ** 2 + (fy * stretch[1]) ** 2)
    if f0 is None:
        shape = 1.0 / np.maximum(f, 1.0) ** power
    else:
        shape = np.exp(-(((f - f0) / (width or f0 * 0.5)) ** 2))
    shape[0, 0] = 0.0
    field = np.fft.ifft2(np.fft.fft2(rng.standard_normal((n, n))) * shape).real
    field = field / (field.std() * 4 or 1.0)
    return np.clip(field + 0.5, 0.0, 1.0).astype(np.float32)


def _voronoi(n, cells, rng):
    """Tileable Voronoi distances (F1, F2) in cell units on a cells x cells jittered grid."""
    import numpy as np

    pts = rng.random((cells, cells, 2)).astype(np.float32)
    p = (np.arange(n, dtype=np.float32) + 0.5) / n * cells
    idx = np.floor(p).astype(int)
    frac = p - idx
    f1 = np.full((n, n), 9.0, dtype=np.float32)
    f2 = np.full((n, n), 9.0, dtype=np.float32)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            pt = pts[((idx + dy) % cells)[:, None], ((idx + dx) % cells)[None, :]]
            d = np.sqrt((pt[..., 0] + dx - frac[None, :]) ** 2 + (pt[..., 1] + dy - frac[:, None]) ** 2)
            f2 = np.minimum(f2, np.maximum(f1, d))
            f1 = np.minimum(f1, d)
    return f1, f2


def _normal_from_height(height, strength):
    """A tangent-space normal map (OpenGL, +Y up, as glTF) from a tileable height field in 0..1.
    `strength` is the height of the relief as a share of the tile, so the look holds at any map size."""
    import numpy as np

    n = height.shape[0]
    dx = (np.roll(height, -1, axis=1) - np.roll(height, 1, axis=1)) * 0.5 * n * strength
    dy = (np.roll(height, -1, axis=0) - np.roll(height, 1, axis=0)) * 0.5 * n * strength
    vec = np.stack([-dx, -dy, np.ones_like(dx)], axis=-1)
    vec /= np.linalg.norm(vec, axis=-1, keepdims=True)
    return (vec * 0.5 + 0.5).astype(np.float32)


def _wrinkle_height(n, rng):
    """Wrinkle paint: ridged, worm-like folds from a band of noise, with Voronoi cell edges for the fine grain."""
    import numpy as np

    warp = _spectral_noise(n, rng, f0=3, width=3)
    band = _spectral_noise(n, rng, f0=34, width=16) - 0.5
    ridged = 1.0 - np.abs(np.clip(band * 5.0 + (warp - 0.5) * 0.8, -1, 1))
    f1, f2 = _voronoi(n, 40, rng)
    edges = _smoothstep(0.0, 0.3, f2 - f1)
    grain = _spectral_noise(n, rng, f0=n / 8, width=n / 16) - 0.5
    return np.clip(ridged ** 2 * 0.65 + edges * 0.3 + grain * 0.25, 0.0, 1.0).astype(np.float32)


def _sand_height(n, rng):
    """Cast sand: fine grain with sparse shallow pits."""
    import numpy as np

    grain = _spectral_noise(n, rng, f0=n / 6, width=n / 8)
    f1, _ = _voronoi(n, 90, rng)
    pits = 1.0 - _smoothstep(0.0, 0.28, f1)
    return np.clip(grain * 0.85 - pits * 0.3 + 0.15, 0.0, 1.0).astype(np.float32)


def _streaks(n, rng):
    """Brushed streaks along u: long thin lines at two scales."""
    import numpy as np

    coarse = _spectral_noise(n, rng, power=0.4, stretch=(40.0, 1.0))
    fine = _spectral_noise(n, rng, power=0.2, stretch=(120.0, 1.0))
    return np.clip(coarse * 0.6 + fine * 0.4, 0.0, 1.0).astype(np.float32)


def _twill_maps(n, rng, tows=12):
    """A 2x2 twill weave over `tows` tows per tile (a multiple of 4): returns (height, shade)."""
    import numpy as np

    pos = (np.arange(n, dtype=np.float32) + 0.5) / n * tows
    idx = np.floor(pos).astype(int)
    frac = pos - idx
    fu, fv = frac[None, :], frac[:, None]
    over_warp = ((idx[None, :] + idx[:, None]) % 4) < 2
    across_warp, along_warp = np.sin(np.pi * fu), np.sin(np.pi * fv)
    across_weft, along_weft = np.sin(np.pi * fv), np.sin(np.pi * fu)
    top_warp = 0.55 + 0.45 * across_warp ** 0.6 * (0.65 + 0.35 * along_warp)
    top_weft = 0.55 + 0.45 * across_weft ** 0.6 * (0.65 + 0.35 * along_weft)
    height = np.where(over_warp, top_warp, top_weft)
    across = np.where(over_warp, across_warp, across_weft)
    gap = _smoothstep(0.0, 0.18, across)
    fibre_v = _spectral_noise(n, rng, power=0.3, stretch=(60.0, 1.0))  # warp tows run along v
    fibre_u = _spectral_noise(n, rng, power=0.3, stretch=(1.0, 60.0))  # weft tows run along u
    fibre = np.where(over_warp, fibre_v, fibre_u)
    shade = (0.45 + 0.9 * across ** 0.8) * (0.8 + 0.4 * fibre) * (0.35 + 0.65 * gap)
    shade = shade * np.where(over_warp, 1.0, 0.72)  # the two directions catch light differently
    return height.astype(np.float32), shade.astype(np.float32)


def _heat_tint(n, rng):
    """Heat tint of a polished header along v: straw and gold at the flange end (v = 0), then blue and violet,
    then plain steel. RGB in sRGB, a multiplier on the steel color."""
    import numpy as np

    v = ((np.arange(n, dtype=np.float32) + 0.5) / n)[:, None] * np.ones((1, n), dtype=np.float32)
    wobble = (_spectral_noise(n, rng, f0=4, width=3) - 0.5) * 0.12
    t = np.clip(v + wobble, 0, 1)
    stops = [
        (0.0, (0.80, 0.62, 0.30)), (0.14, (0.93, 0.74, 0.32)), (0.26, (0.45, 0.35, 0.78)),
        (0.38, (0.38, 0.52, 0.85)), (0.5, (0.83, 0.85, 0.88)), (1.0, (0.83, 0.85, 0.88)),
    ]
    out = np.zeros((n, n, 3), dtype=np.float32)
    for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
        inside = ((t >= t0) & (t <= t1))[..., None]
        w = np.clip((t - t0) / (t1 - t0), 0, 1)[..., None]
        out += inside * (w * np.array(c1, dtype=np.float32) + (1 - w) * np.array(c0, dtype=np.float32))
    return out


def _image(name, array, color=True):
    """A packed image from an (n, n, 3) float array in 0..1 (sRGB for color maps, raw values otherwise)."""
    import numpy as np

    n = array.shape[0]
    img = bpy.data.images.new(name, n, n, alpha=False)
    img.colorspace_settings.name = "sRGB" if color else "Non-Color"
    pixels = np.ones((n, n, 4), dtype=np.float32)
    pixels[:, :, :3] = np.clip(array, 0.0, 1.0)
    if img.is_float and color:
        rgb = pixels[:, :, :3]
        pixels[:, :, :3] = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    img.pixels.foreach_set(pixels.ravel())
    img.pack()
    return img


def _texture(mat, image):
    tex = mat.node_tree.nodes.new("ShaderNodeTexImage")
    tex.image = image
    tex.interpolation = "Linear"
    tex.extension = "REPEAT"
    return tex


def bake_detail(mat, preset, size=2048, base=None, heat=False, seed=7):
    """Paints the preset's procedural detail into image maps and wires them to the material, so the detail
    survives the glTF export. `size` is the map size in pixels (2048 for the main parts, 512 for tests).
    wrinkle and sand give a normal map, streaks a roughness map (G roughness, B metallic) and a faint normal,
    twill a base color map and a normal map, heat (polished-steel only, `heat=True`) a base color tint along
    the part's V. Returns what it baked ({} when the preset has no detail or heat is off). Call detail_uv()
    on the part so a tile covers `tile_mm` of the real surface."""
    import numpy as np

    spec = PRESETS[preset]
    kind = spec.get("detail")
    if not kind or (kind == "heat" and not heat):
        return {}
    rng = np.random.default_rng(seed)
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes.get("Principled BSDF")
    baked = {}

    def normal(height, name):
        tex = _texture(mat, _image(f"{mat.name}-{name}-normal", _normal_from_height(height, spec["strength"]), color=False))
        node = nodes.new("ShaderNodeNormalMap")
        links.new(tex.outputs["Color"], node.inputs["Color"])
        links.new(node.outputs["Normal"], _input(bsdf, "Normal"))
        baked["normal"] = size

    if kind == "wrinkle":
        normal(_wrinkle_height(size, rng), "wrinkle")
    elif kind == "sand":
        normal(_sand_height(size, rng), "sand")
    elif kind == "streaks":
        streaks = _streaks(size, rng)
        rough = np.clip(spec["roughness"] + (streaks - 0.5) * 0.5, 0.04, 0.9)
        packed = np.stack([np.ones_like(rough), rough, np.full_like(rough, spec["metallic"])], axis=-1)
        tex = _texture(mat, _image(f"{mat.name}-streaks-roughness", packed, color=False))
        sep = nodes.new("ShaderNodeSeparateColor")
        links.new(tex.outputs["Color"], sep.inputs["Color"])
        links.new(sep.outputs["Green"], _input(bsdf, "Roughness"))
        links.new(sep.outputs["Blue"], _input(bsdf, "Metallic"))
        baked["roughness"] = size
        normal(streaks, "streaks")
    elif kind == "twill":
        height, shade = _twill_maps(size, rng)
        rgb = np.array(hex_rgb(base or spec["color"], linear=False), dtype=np.float32)
        tone = 0.55 + rgb / max(float(rgb.max()), 1e-3) * 0.45  # keeps a hint of the base hue
        color_map = np.clip((0.012 + shade[..., None] * 0.16) * tone, 0.0, 1.0)  # fibres catch light: near black to gunmetal
        tex = _texture(mat, _image(f"{mat.name}-twill-color", color_map, color=True))
        links.new(tex.outputs["Color"], _input(bsdf, "Base Color"))
        baked["base_color"] = size
        normal(height, "twill")
    elif kind == "heat":
        small = max(256, size // 2)
        rgb = np.array(hex_rgb(base or spec["color"], linear=False), dtype=np.float32)
        tint = _heat_tint(small, rng) * (rgb / max(float(rgb.max()), 1e-3))
        tex = _texture(mat, _image(f"{mat.name}-heat-color", tint, color=True))
        links.new(tex.outputs["Color"], _input(bsdf, "Base Color"))
        baked["base_color"] = small
    mat["wb_tile_mm"] = spec.get("tile_mm", 0.0)
    mat["wb_detail"] = kind
    note(baked={**META.get("baked", {}), mat.name: {"detail": kind, "maps": baked}})
    return baked


# ---------------------------------------------------------------- geometry

def link(obj):
    bpy.context.scene.collection.objects.link(obj)
    return obj


def smooth(mesh, angle=40):
    if hasattr(mesh, "shade_smooth"):
        mesh.shade_smooth()
    else:
        for poly in mesh.polygons:
            poly.use_smooth = True
    if hasattr(mesh, "set_sharp_from_angle"):
        mesh.set_sharp_from_angle(angle=math.radians(angle))


def lathe(name, profile_mm, materials, segments=96, band=None):
    """Turns a side profile [(r, z), ...] in millimetres around Z into a mesh with UVs.

    Points with r == 0 close the surface on the axis. `band` = (i, j) marks the faces between profile
    points i and j with material 1, for a label: their UVs run 0..1 around and 0..1 from point i to
    point j. Other faces use material 0, with UVs along the profile.
    """
    import bmesh

    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    rings = []
    for r, z in profile_mm:
        if r <= 1e-6:
            rings.append([bm.verts.new((0, 0, z * MM))])
        else:
            rings.append([
                bm.verts.new((r * MM * math.cos(2 * math.pi * j / segments), r * MM * math.sin(2 * math.pi * j / segments), z * MM))
                for j in range(segments)
            ])
    lengths = [0.0]
    for (r0, z0), (r1, z1) in zip(profile_mm, profile_mm[1:]):
        lengths.append(lengths[-1] + math.hypot(r1 - r0, z1 - z0))
    total = lengths[-1] or 1.0

    def uv(i, j, in_band):
        z = profile_mm[i][1]
        if in_band:
            z0, z1 = profile_mm[band[0]][1], profile_mm[band[1]][1]
            v = (z - z0) / ((z1 - z0) or 1)
        else:
            v = lengths[i] / total
        return (j / segments, v)

    for i in range(len(rings) - 1):
        a, b = rings[i], rings[i + 1]
        in_band = bool(band) and band[0] <= i < band[1]
        for j in range(segments):
            k = (j + 1) % segments
            if len(a) == 1 and len(b) == 1:
                continue
            if len(a) == 1:
                verts, idx = [a[0], b[j], b[k]], [(i, j + 0.5), (i + 1, j), (i + 1, j + 1)]
            elif len(b) == 1:
                verts, idx = [a[j], b[0], a[k]], [(i, j), (i + 1, j + 0.5), (i, j + 1)]
            else:
                verts, idx = [a[j], a[k], b[k], b[j]], [(i, j), (i, j + 1), (i + 1, j + 1), (i + 1, j)]
            # Wind the faces outward: the profile runs bottom to top, so a, b, then around.
            try:
                face = bm.faces.new(list(reversed(verts)))
                idx = list(reversed(idx))
            except ValueError:
                continue
            face.material_index = 1 if in_band else 0
            for loop, (ri, sj) in zip(face.loops, idx):
                loop[uv_layer].uv = uv(ri, sj, in_band)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    for mat in materials:
        mesh.materials.append(mat)
    smooth(mesh)
    return link(bpy.data.objects.new(name, mesh))


def rounded_slab(name, width, height, depth, radius, edge, mat):
    """A slab in millimetres standing on z = 0: width along X, height along Z, depth along Y, with
    rounded corners seen from the front (radius) and soft edges all round (edge)."""
    import bmesh

    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=(width * MM, depth * MM, height * MM), verts=bm.verts)
    bmesh.ops.translate(bm, vec=(0, 0, height * MM / 2), verts=bm.verts)
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    obj = link(bpy.data.objects.new(name, mesh))
    weight = mesh.attributes.get("bevel_weight_edge") or mesh.attributes.new("bevel_weight_edge", "FLOAT", "EDGE")
    for e in mesh.edges:
        v0, v1 = mesh.vertices[e.vertices[0]].co, mesh.vertices[e.vertices[1]].co
        weight.data[e.index].value = 1.0 if abs(v0.y - v1.y) > 1e-9 else 0.0
    corners = obj.modifiers.new("corners", "BEVEL")
    corners.limit_method = "WEIGHT"
    corners.width = min(radius, width / 2 - 0.1, height / 2 - 0.1) * MM
    corners.segments = 12
    soft = obj.modifiers.new("edges", "BEVEL")
    soft.limit_method = "ANGLE"
    soft.angle_limit = math.radians(60)
    soft.width = min(edge, depth / 2 - 0.05) * MM
    soft.segments = 6
    apply_modifiers(obj)
    smooth(obj.data, angle=35)
    box_uv(obj)
    return obj


def apply_transform(obj):
    """Bakes the object's location, rotation, and scale into its mesh."""
    bpy.context.view_layer.update()
    obj.data.transform(obj.matrix_world)
    obj.location, obj.rotation_euler, obj.scale = (0, 0, 0), (0, 0, 0), (1, 1, 1)
    return obj


def apply_modifiers(obj):
    depsgraph = bpy.context.evaluated_depsgraph_get()
    evaluated = obj.evaluated_get(depsgraph)
    mesh = bpy.data.meshes.new_from_object(evaluated)
    old = obj.data
    obj.modifiers.clear()
    obj.data = mesh
    bpy.data.meshes.remove(old)


def bevel_edges(obj, width_mm=0.8, segments=2, angle=30):
    """The edge rule of taste profile L-15: a bevel of 0.6 to 1 mm (clamped to that range) with 2 segments on every
    hard edge, plus weighted normals, applied so it exports. Hard means an angle over `angle` degrees. Run it
    before detail_uv() and before the GLB."""
    width = min(max(width_mm, 0.6), 1.0) * MM
    smooth(obj.data, angle=angle)
    bevel = obj.modifiers.new("edge-bevel", "BEVEL")
    bevel.limit_method = "ANGLE"
    bevel.angle_limit = math.radians(angle)
    bevel.width = width
    bevel.segments = segments
    weighted = obj.modifiers.new("edge-normals", "WEIGHTED_NORMAL")
    weighted.keep_sharp = True
    weighted.weight = 50
    apply_modifiers(obj)
    return obj


def detail_uv(obj):
    """Box UVs at real scale for a part whose material baked detail: one tile of the maps covers the material's
    `wb_tile_mm` of the surface in both directions, so the grain keeps its size on a part of any size."""
    tile = next((slot.material.get("wb_tile_mm") for slot in obj.material_slots if slot.material and slot.material.get("wb_tile_mm")), None)
    if not tile:
        return obj
    mesh = obj.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    uv = mesh.uv_layers.active.data
    size = tile * MM
    for poly in mesh.polygons:
        n = poly.normal
        axis = max(range(3), key=lambda i: abs(n[i]))
        u_axis, v_axis = {0: (1, 2), 1: (0, 2), 2: (0, 1)}[axis]
        for li in poly.loop_indices:
            co = mesh.vertices[mesh.loops[li].vertex_index].co
            uv[li].uv = (co[u_axis] / size, co[v_axis] / size)
    return obj


def box_uv(obj):
    """Projects UVs per face along its main axis, so a label or screen image maps without stretching."""
    mesh = obj.data
    if not mesh.uv_layers:
        mesh.uv_layers.new(name="UVMap")
    uv = mesh.uv_layers.active.data
    xs = [v.co for v in mesh.vertices]
    lo = Vector((min(c.x for c in xs), min(c.y for c in xs), min(c.z for c in xs)))
    hi = Vector((max(c.x for c in xs), max(c.y for c in xs), max(c.z for c in xs)))
    span = hi - lo
    for poly in mesh.polygons:
        n = poly.normal
        axis = max(range(3), key=lambda i: abs(n[i]))
        u_axis, v_axis = {0: (1, 2), 1: (0, 2), 2: (0, 1)}[axis]
        for li in poly.loop_indices:
            co = mesh.vertices[mesh.loops[li].vertex_index].co
            u = (co[u_axis] - lo[u_axis]) / (span[u_axis] or 1)
            v = (co[v_axis] - lo[v_axis]) / (span[v_axis] or 1)
            if axis == 1 and n[1] > 0:
                u = 1 - u
            uv[li].uv = (u, v)


def curve_slab(name, outlines_mm, thickness_mm, mat, bevel_mm=0.15):
    """A flat part from closed 2D outlines in millimetres (holes allowed), extruded around z = 0."""
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "2D"
    curve.fill_mode = "BOTH"
    curve.extrude = thickness_mm * MM / 2
    curve.bevel_depth = bevel_mm * MM
    curve.bevel_resolution = 3
    for outline in outlines_mm:
        spline = curve.splines.new("POLY")
        spline.points.add(len(outline) - 1)
        for p, (x, y) in zip(spline.points, outline):
            p.co = (x * MM, y * MM, 0, 1)
        spline.use_cyclic_u = True
    temp = link(bpy.data.objects.new(name + "-curve", curve))
    depsgraph = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(temp.evaluated_get(depsgraph))
    bpy.data.objects.remove(temp)
    bpy.data.curves.remove(curve)
    mesh.materials.append(mat)
    smooth(mesh, angle=50)
    return link(bpy.data.objects.new(name, mesh))


def rounded_rect(w, h, r, steps=6, cx=0.0, cy=0.0):
    pts = []
    corners = [(w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)]
    for x, y, start in corners:
        for s in range(steps + 1):
            a = math.radians(start + 90 * s / steps)
            pts.append((cx + x + r * math.cos(a), cy + y + r * math.sin(a)))
    return pts


def ellipse(rx, ry, cx=0.0, cy=0.0, steps=32):
    return [(cx + rx * math.cos(2 * math.pi * s / steps), cy + ry * math.sin(2 * math.pi * s / steps)) for s in range(steps)]


def bounds(objects):
    bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in objects for c in o.bound_box]
    lo = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
    hi = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
    return lo, hi


# ---------------------------------------------------------------- stage, lights, camera

def stage(kind, objects, color="#e9e6f2"):
    """A pedestal under the objects: none, round (one disc), or stepped (two discs). Returns its parts."""
    if kind in (None, "", "none"):
        return []
    lo, hi = bounds(objects)
    radius = max(hi.x - lo.x, hi.y - lo.y) / 2 / MM
    mat = material("stage", "satin", color=color)
    tiers = [(radius * 1.9, radius * 0.32)] if kind == "round" else [(radius * 2.4, radius * 0.22), (radius * 1.7, radius * 0.22)]
    parts, top = [], lo.z / MM
    for r, h in tiers:
        e = min(1.5, h / 4)
        profile = [(0, top), (r - e, top), (r, top + e), (r, top + h - e), (r - e, top + h), (0, top + h)]
        parts.append(lathe("stage", profile, [mat], segments=128))
        top += h
    lift = top * MM - lo.z
    for o in objects:
        o.location.z += lift
    return parts


def look_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()


def area_light(name, size, power, location, target, color=(1, 1, 1), size_y=None, shadow=True):
    data = bpy.data.lights.new(name, "AREA")
    data.energy = power
    data.color = color
    if not shadow and hasattr(data, "use_shadow"):
        data.use_shadow = False  # a light for reflections only: no long shadow across the floor of a still
    if size_y:
        data.shape = "RECTANGLE"
        data.size, data.size_y = size, size_y
    else:
        data.size = size
    obj = link(bpy.data.objects.new(name, data))
    obj.location = location
    look_at(obj, target)
    return obj


def studio(objects, theme="light", hue=None, hdri=None, strength=1.0, azimuth=None):
    """Product lighting placed around the camera, the way cans and bottles are shot: a key from the side,
    a dim fill, two strip lights behind the sides for the long highlights along the edges, and a top
    light. The front of the subject reflects the dim world, so a label keeps its color. Power scales
    with the square of the distance; an HDRI file replaces the world when given."""
    scene = bpy.context.scene
    lo, hi = bounds(objects)
    center = (lo + hi) / 2
    radius = max((hi - lo).length / 2, 0.01)
    d = radius * 5
    k = (d / 0.5) ** 2 * strength
    cam = param_float("AZIMUTH", -28) if azimuth is None else azimuth
    tint = mix((1, 1, 1), hex_rgb(hue), 0.12) if hue else (1, 1, 1)

    def around(delta, elevation, distance=d):
        a, e = math.radians(cam + delta), math.radians(elevation)
        return center + Vector((distance * math.sin(a) * math.cos(e), -distance * math.cos(a) * math.cos(e), distance * math.sin(e)))

    # Calibrated on 2026-11-10 so a white label facing the key renders just under clipping.
    # High and wide, so its shadow stays short and soft and ends inside the frame of a still.
    area_light("key", radius * 5, 2.7 * k, around(-70, 52), center, tint)
    area_light("fill", radius * 6, 0.55 * k, around(60, 10), center, shadow=False)
    area_light("strip-left", radius * 0.5, 1.5 * k, around(-118, 6), center, size_y=radius * 6, shadow=False)
    area_light("strip-right", radius * 0.5, 1.5 * k, around(118, 6), center, size_y=radius * 6, shadow=False)
    area_light("top", radius * 4, 0.8 * k, center + Vector((0, 0, d)), center)
    world = bpy.data.worlds.new("studio")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    if hdri:
        env = world.node_tree.nodes.new("ShaderNodeTexEnvironment")
        env.image = bpy.data.images.load(hdri)
        world.node_tree.links.new(env.outputs["Color"], bg.inputs["Color"])
        bg.inputs["Strength"].default_value = 0.8
    else:
        base = hex_rgb(hue) if hue else (0.5, 0.5, 0.55)
        bg.inputs["Color"].default_value = (*(mix((0.9, 0.9, 0.92), base, 0.15) if theme == "light" else mix((0.02, 0.02, 0.03), base, 0.25)), 1)
        bg.inputs["Strength"].default_value = 0.12 if theme == "light" else 0.04
    note(lighting="hdri" if hdri else "softboxes")
    return center, radius


def ground(objects, catcher=True, color="#ecebf0"):
    lo, hi = bounds(objects)
    size = max((hi - lo).length * 12, 1.0)
    mesh = bpy.data.meshes.new("ground")
    s = size / 2
    mesh.from_pydata([(-s, -s, lo.z), (s, -s, lo.z), (s, s, lo.z), (-s, s, lo.z)], [], [(0, 1, 2, 3)])
    obj = link(bpy.data.objects.new("ground", mesh))
    obj.data.materials.append(material("ground", "paper", color=color))
    if catcher and hasattr(obj, "is_shadow_catcher"):
        obj.is_shadow_catcher = True
    return obj


def camera(center, radius, azimuth=-28, elevation=14, lens=70, aspect=1.0, margin=1.18):
    data = bpy.data.cameras.new("camera")
    data.lens = lens
    data.sensor_fit = "AUTO"
    cam = link(bpy.data.objects.new("camera", data))
    # AUTO fits the lens to the longer side, so the subject must fit the shorter one.
    fov = data.angle if aspect == 1 else 2 * math.atan(math.tan(data.angle / 2) * min(aspect, 1 / aspect))
    dist = radius / math.sin(fov / 2) * margin
    a, e = math.radians(azimuth), math.radians(elevation)
    cam.location = center + Vector((dist * math.sin(a) * math.cos(e), -dist * math.cos(a) * math.cos(e), dist * math.sin(e)))
    look_at(cam, center)
    data.clip_start = max(radius / 100, 0.0005)
    data.clip_end = radius * 200
    bpy.context.scene.camera = cam
    return cam


# ---------------------------------------------------------------- render settings

def engines():
    return [i.identifier for i in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]


def color_management(scene):
    """Khronos PBR Neutral keeps product and brand colors as authored (three.js: NeutralToneMapping);
    VIEW=agx gives AgX, softer on very bright light, for scenes and loops."""
    view = scene.view_settings
    wanted = ["AgX", "Khronos PBR Neutral"] if param("VIEW", "neutral").lower() == "agx" else ["Khronos PBR Neutral", "AgX"]
    for name in wanted:
        try:
            view.view_transform = name
            break
        except TypeError:
            continue
    view.exposure = param_float("EXPOSURE", 0.0)
    note(view=view.view_transform)


def use_cycles(samples=128, transparent=False):
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    device = "CPU"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA", "HIP", "METAL", "ONEAPI"):
        try:
            prefs.compute_device_type = kind
        except TypeError:
            continue
        if hasattr(prefs, "refresh_devices"):
            prefs.refresh_devices()
        else:
            prefs.get_devices()
        found = [d for d in prefs.devices if d.type == kind]
        if found:
            for d in prefs.devices:
                d.use = d.type == kind
            device = kind
            break
    scene.cycles.device = "GPU" if device != "CPU" else "CPU"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.use_denoising = True
    try:
        scene.cycles.denoiser = "OPENIMAGEDENOISE"
    except TypeError:
        pass
    scene.render.film_transparent = transparent
    color_management(scene)
    note(engine="CYCLES", device=device, samples=samples)
    return device


def use_eevee(samples=48, raytracing=True):
    scene = bpy.context.scene
    name = next((e for e in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT") if e in engines()), None)
    if name is None:
        return use_cycles(samples=24)
    scene.render.engine = name
    eevee = scene.eevee
    for attr, value in (("taa_render_samples", samples), ("use_raytracing", raytracing), ("use_gtao", True), ("use_shadows", True)):
        if hasattr(eevee, attr):
            try:
                setattr(eevee, attr, value)
            except (TypeError, AttributeError):
                pass
    color_management(scene)
    note(engine=name, samples=samples)
    return name


def resolution(width, height):
    scene = bpy.context.scene
    scene.render.resolution_x = int(width)
    scene.render.resolution_y = int(height)
    scene.render.resolution_percentage = 100


def image_format(path, settings):
    ext = os.path.splitext(path)[1].lower()
    if hasattr(settings, "media_type"):
        try:
            settings.media_type = "IMAGE"
        except TypeError:
            pass
    settings.file_format = {".webp": "WEBP", ".jpg": "JPEG", ".jpeg": "JPEG"}.get(ext, "PNG")
    settings.color_mode = "RGBA" if settings.file_format in ("PNG", "WEBP") else "RGB"
    if settings.file_format in ("WEBP", "JPEG"):
        settings.quality = 90


def render_still(path):
    scene = bpy.context.scene
    image_format(path, scene.render.image_settings)
    scene.render.filepath = path
    bpy.ops.render.render(write_still=True)
    return path


# ---------------------------------------------------------------- outputs

def export_glb(path, objects):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    options = dict(
        filepath=path,
        export_format="GLB",
        use_selection=True,
        export_apply=True,
        export_yup=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_cameras=False,
        export_lights=False,
    )
    bpy.ops.export_scene.gltf(**options)
    return path


def contact_sheet(path, center, radius, size=384, samples=24):
    """Four views of the subject in one image, for the visual inspection (asset-tools.md, Blender)."""
    import numpy as np

    scene = bpy.context.scene
    previous = (scene.render.resolution_x, scene.render.resolution_y, scene.render.film_transparent, scene.camera)
    resolution(size, size)
    use_cycles(samples=samples, transparent=False)
    tmp = tempfile.mkdtemp(prefix="wb-sheet-")
    tiles = []
    for i, (az, el) in enumerate(((-28, 14), (32, 8), (150, 18), (0, 62))):
        camera(center, radius, azimuth=az, elevation=el)
        tile = render_still(os.path.join(tmp, f"view{i}.png"))
        img = bpy.data.images.load(tile)
        px = np.empty(size * size * 4, dtype=np.float32)
        img.pixels.foreach_get(px)
        tiles.append(px.reshape(size, size, 4))
        bpy.data.images.remove(img)
    # Blender rows run bottom to top: the first two views form the upper row.
    sheet = np.concatenate([np.concatenate(tiles[2:4], axis=1), np.concatenate(tiles[0:2], axis=1)], axis=0)
    out = bpy.data.images.new("sheet", size * 2, size * 2, alpha=True)
    out.pixels.foreach_set(sheet.ravel())
    out.filepath_raw = path
    out.file_format = "PNG"
    out.save()
    shutil.rmtree(tmp, ignore_errors=True)
    scene.render.resolution_x, scene.render.resolution_y, scene.render.film_transparent, scene.camera = previous
    return path


def encode_video(frames, fps, paths):
    """Encodes a list of PNG frames to each path (.webm as VP9, .mp4 as H.264) with Blender's own FFmpeg."""
    width, height = bpy.context.scene.render.resolution_x, bpy.context.scene.render.resolution_y
    for path in paths:
        sc = bpy.data.scenes.new("encode")
        sc.render.resolution_x, sc.render.resolution_y, sc.render.resolution_percentage = width, height, 100
        sc.render.fps = fps
        sc.frame_start, sc.frame_end = 1, len(frames)
        editor = sc.sequence_editor_create()
        strips = editor.strips if hasattr(editor, "strips") else editor.sequences  # renamed in Blender 5.0
        strip = strips.new_image(name="frames", filepath=frames[0], channel=1, frame_start=1)
        for f in frames[1:]:
            strip.elements.append(os.path.basename(f))
        settings = sc.render.image_settings
        if hasattr(settings, "media_type"):
            settings.media_type = "VIDEO"
        settings.file_format = "FFMPEG"
        ff = sc.render.ffmpeg
        webm = path.lower().endswith(".webm")
        ff.format = "WEBM" if webm else "MPEG4"
        codecs = [i.identifier for i in ff.bl_rna.properties["codec"].enum_items]
        ff.codec = ("VP9" if "VP9" in codecs else "WEBM") if webm else "H264"
        for attr, value in (("constant_rate_factor", "MEDIUM"), ("ffmpeg_preset", "GOOD"), ("gopsize", fps)):
            try:
                setattr(ff, attr, value)
            except (TypeError, AttributeError):
                pass
        settings.color_mode = "RGB"
        out_dir = tempfile.mkdtemp(prefix="wb-video-")
        sc.render.filepath = os.path.join(out_dir, "clip")
        sc.render.use_file_extension = True
        bpy.ops.render.render(animation=True, scene=sc.name)
        made = [os.path.join(out_dir, f) for f in os.listdir(out_dir)]
        if not made:
            raise RuntimeError(f"no video written for {path}")
        os.makedirs(os.path.dirname(os.path.abspath(path)), exist_ok=True)
        shutil.move(made[0], path)
        shutil.rmtree(out_dir, ignore_errors=True)
        bpy.data.scenes.remove(sc)


def classes(objects):
    return {slot.material.name: slot.material.get("wb_class") for o in objects for slot in o.material_slots if slot.material}


def pose(objects, center, tilt=0.0, lean=0.0, azimuth=-28.0, elevation=14.0):
    """Sets the product at an angle for its stills (taste profile S-26: the main object is never forced upright).
    TILT turns it in the picture plane, in degrees; positive leans its top to the right as the camera sees it.
    LEAN tips its top toward the camera; positive shows more of the top. It turns around its own center, so the
    framing and the lights, which are placed around the camera, stay as they are. The GLB is exported before,
    upright, so three.js poses the same model itself."""
    if not tilt and not lean:
        return False
    a, e = math.radians(azimuth), math.radians(elevation)
    forward = -Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e))).normalized()
    right = forward.cross(Vector((0, 0, 1)))
    right = right.normalized() if right.length > 1e-6 else Vector((1, 0, 0))
    turn = Matrix.Rotation(math.radians(tilt), 4, forward) @ Matrix.Rotation(math.radians(lean), 4, right)
    pivot = Matrix.Translation(center) @ turn @ Matrix.Translation(-center)
    for obj in objects:
        if obj.parent not in objects:  # a child follows its parent
            obj.matrix_world = pivot @ obj.matrix_world
    bpy.context.view_layer.update()
    return True


def finish_product(parts, theme="light", hue=None, stage_kind="none"):
    """The common tail of a product template: stage, lights, camera, then every requested output."""
    stage_parts = stage(stage_kind, parts)
    center, radius = studio(parts + stage_parts, theme=theme, hue=hue, hdri=param("HDRI"))
    floor = ground(parts + stage_parts, catcher=True)
    shipped = parts + (stage_parts if param("EXPORT_STAGE") == "1" else [])
    note(materials=classes(shipped))
    for glb in outputs("OUT_GLB"):
        export_glb(glb, shipped)
    tilt, lean = param_float("TILT", 0), param_float("LEAN", 0)
    if (tilt or lean) and stage_parts:
        raise RuntimeError("TILT and LEAN pose a product that floats, and a stage stays upright: set STAGE=none")
    if pose(parts, center, tilt=tilt, lean=lean, azimuth=param_float("AZIMUTH", -28), elevation=param_float("ELEVATION", 14)):
        floor.hide_render = True  # a posed product floats; the page gives it its shadow
        note(pose={"tilt": tilt, "lean": lean, "floor": "hidden"})
    for still in outputs("OUT_STILL"):
        # HD by default (taste profile S-27): at least twice the size the still is shown at.
        size = param_int("SIZE", 2048)
        width, height = param_int("WIDTH", size), param_int("HEIGHT", size)
        resolution(width, height)
        device = use_cycles(samples=param_int("SAMPLES", 128), transparent=True)
        camera(center, radius, azimuth=param_float("AZIMUTH", -28), elevation=param_float("ELEVATION", 14), aspect=width / height)
        render_still(still)
        note(still={"engine": "CYCLES", "device": device, "samples": param_int("SAMPLES", 128), "size": size, "width": width, "height": height})
    for folder in outputs("OUT_SEQUENCE"):
        render_sequence(folder, parts, center, radius, floor)
    for preview in outputs("OUT_PREVIEW"):
        if hasattr(floor, "is_shadow_catcher"):
            floor.is_shadow_catcher = False  # the inspection sheet shows the floor and the contact shadow on it
        contact_sheet(preview, center, radius, size=param_int("PREVIEW_SIZE", 384), samples=param_int("PREVIEW_SAMPLES", 24))
    write_meta()


def smoothstep(t):
    return t * t * (3 - 2 * t)


def render_sequence(folder, parts, center, radius, floor):
    """A subject move as numbered frames, for a canvas scrubbed by scroll (references/frontend/scroll-journey.md,
    Techniques: a frame sequence). MOVE=turn turns the subject about its vertical axis by TURN degrees (360 by
    default; a full turn leaves out its last frame, so it loops), push dollies the camera in from PUSH_FROM to
    PUSH_TO times the framing distance, and assembly brings the parts in from EXPLODE times the radius apart.
    FRAMES frames of FRAME_WIDTH x FRAME_HEIGHT (FRAME_SIZE, 1280 by default) with a transparent ground, rendered
    with EEVEE (SEQ_ENGINE=cycles for Cycles), named frame-0001.png and up. The lights stay with the camera, so a
    turn reads as a turntable. image-tools.mjs frames packs them for the web."""
    frames = max(2, param_int("FRAMES", 24))
    move = (param("MOVE", "turn") or "turn").lower()
    if move not in ("turn", "push", "assembly"):
        raise RuntimeError(f"MOVE={move}: use turn, push, or assembly")
    size = param_int("FRAME_SIZE", 1280)
    width, height = param_int("FRAME_WIDTH", size), param_int("FRAME_HEIGHT", size)
    resolution(width, height)
    if (param("SEQ_ENGINE", "eevee") or "eevee").lower() == "cycles":
        engine = "CYCLES"
        use_cycles(samples=param_int("FRAME_SAMPLES", 48), transparent=True)
    else:
        engine = use_eevee(samples=param_int("FRAME_SAMPLES", 32))
        bpy.context.scene.render.film_transparent = True
    # EEVEE has no shadow catcher: the floor would render as a plane, so the page gives the frames their shadow.
    hidden = floor.hide_render
    if engine != "CYCLES":
        floor.hide_render = True
    azimuth, elevation = param_float("AZIMUTH", -28), param_float("ELEVATION", 14)
    turn = param_float("TURN", 360)
    loops = move == "turn" and abs(turn) % 360 == 0
    explode = param_float("EXPLODE", 0.6)
    push_from, push_to = param_float("PUSH_FROM", 1.6), param_float("PUSH_TO", 1.0)
    roots = [o for o in parts if o.parent not in parts]
    start = {o.name: o.matrix_world.copy() for o in roots}

    def away(obj):
        """The direction a part leaves the assembly in: from the center to its own center, else up."""
        lo, hi = bounds([obj])
        direction = (lo + hi) / 2 - center
        return direction.normalized() if direction.length > radius * 0.05 else Vector((0, 0, 1))

    directions = {o.name: away(o) for o in roots}
    os.makedirs(folder, exist_ok=True)
    for i in range(frames):
        t = i / frames if loops else i / (frames - 1)
        eased = smoothstep(t)
        margin = 1.18
        for o in roots:
            o.matrix_world = start[o.name]
        if move == "turn":
            spin = Matrix.Translation(center) @ Matrix.Rotation(math.radians(turn * t), 4, "Z") @ Matrix.Translation(-center)
            for o in roots:
                o.matrix_world = spin @ start[o.name]
        elif move == "push":
            margin = push_from + (push_to - push_from) * eased
        else:
            margin = 1.18 * (1 + explode * 0.5)
            for o in roots:
                o.matrix_world = Matrix.Translation(directions[o.name] * radius * explode * (1 - eased)) @ start[o.name]
        bpy.context.view_layer.update()
        cam = camera(center, radius, azimuth=azimuth, elevation=elevation, aspect=width / height, margin=margin)
        render_still(os.path.join(folder, f"frame-{i + 1:04d}.png"))
        bpy.data.objects.remove(cam, do_unlink=True)
    for o in roots:
        o.matrix_world = start[o.name]
    floor.hide_render = hidden
    bpy.context.view_layer.update()
    note(sequence={"frames": frames, "move": move, "width": width, "height": height, "engine": engine, "loops": loops})
