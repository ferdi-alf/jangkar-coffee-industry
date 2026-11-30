# SPDX-License-Identifier: MIT
"""Local image tools for 2.5D work (references/frontend/asset-tools.md, section Image tools).

Run by image-tools.mjs with the Python of ~/Tools/workbench-ai/py (scripts/setup-image-tools.mjs):

  python image_tools.py cutout <in> <out.png> [--trim PAD] [--matte <mask.png>]
  python image_tools.py depth <in> <out.png> [--size 518]
  python image_tools.py frames <folder> <out folder> [--desktop 1280] [--phone 640] [--quality 80] [--alpha 100]

cutout: BiRefNet lite (MIT) separates the subject; the result keeps the original pixels with the mask as alpha.
depth:  Depth Anything V2 Small (Apache-2.0) estimates relative depth; near is white, far is black.
frames: packs a Blender sequence (frame-0001.png and up) for a canvas scrubbed by scroll: a desktop set, a phone set
        with every other frame at a smaller width, a poster, and sequence.json (count, sizes, file pattern, bytes).
  python image_tools.py grade <in> <out.png|webp> [--tint #hex ...] [--duotone #shadow,#light ...] [--rim #hex ...] [--motion-blur px ...]

grade:  Pillow and numpy only: tint or duotone, then a rim light along the alpha edge, then a directional motion blur.
Prints one JSON line with what it did, for the provenance file.
"""
import json
import os
import re
import sys
import time

from PIL import Image

def models_dir():
    root = os.environ.get("WORKBENCH_AI_DIR") or os.path.join(os.path.expanduser("~"), "Tools", "workbench-ai")
    return os.path.join(root, "models")


def session(name):
    import onnxruntime as ort  # only cutout and depth need it; frames runs with Pillow alone

    path = os.path.join(models_dir(), name)
    if not os.path.exists(path):
        raise SystemExit(f"model missing: {path}; run node <workbench>/scripts/setup-image-tools.mjs")
    return ort.InferenceSession(path, providers=["CPUExecutionProvider"])


def to_tensor(image, width, height):
    import numpy as np

    MEAN = np.array([0.485, 0.456, 0.406], dtype=np.float32)
    STD = np.array([0.229, 0.224, 0.225], dtype=np.float32)
    rgb = np.asarray(image.convert("RGB").resize((width, height), Image.BILINEAR), dtype=np.float32) / 255.0
    return ((rgb - MEAN) / STD).transpose(2, 0, 1)[None].astype(np.float32)


def cutout(src, out, trim=None, matte=None):
    import numpy as np

    image = Image.open(src)
    image.load()
    w, h = image.size
    run = session("birefnet-lite.onnx")
    raw = run.run(None, {run.get_inputs()[0].name: to_tensor(image, 1024, 1024)})[0][0, 0]
    # The export returns logits; a mask already in 0..1 is kept as it is.
    mask = raw if raw.min() >= 0.0 and raw.max() <= 1.0 else 1.0 / (1.0 + np.exp(-raw))
    alpha = Image.fromarray((np.clip(mask, 0, 1) * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)
    rgba = image.convert("RGBA")
    rgba.putalpha(alpha)
    box = None
    if trim is not None:
        bbox = alpha.point(lambda v: 255 if v > 8 else 0).getbbox()
        if bbox:
            pad = int(trim)
            box = (max(bbox[0] - pad, 0), max(bbox[1] - pad, 0), min(bbox[2] + pad, w), min(bbox[3] + pad, h))
            rgba = rgba.crop(box)
            alpha = alpha.crop(box)
    rgba.save(out)
    if matte:
        alpha.save(matte)
    covered = float((np.asarray(alpha) > 127).mean())
    return {"model": "BiRefNet lite (onnx-community/BiRefNet_lite-ONNX)", "license": "MIT", "size": list(rgba.size), "source_size": [w, h], "subject_share": round(covered, 3), "trim": box}


def depth(src, out, size=518):
    import numpy as np

    image = Image.open(src)
    image.load()
    w, h = image.size
    scale = size / min(w, h)
    tw, th = max(14, round(w * scale / 14) * 14), max(14, round(h * scale / 14) * 14)
    run = session("depth-anything-v2-small.onnx")
    pred = run.run(None, {run.get_inputs()[0].name: to_tensor(image, tw, th)})[0][0]
    lo, hi = float(pred.min()), float(pred.max())
    norm = (pred - lo) / (hi - lo or 1.0)
    Image.fromarray((norm * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR).save(out)
    return {"model": "Depth Anything V2 Small (onnx-community/depth-anything-v2-small)", "license": "Apache-2.0", "size": [w, h], "inference": [tw, th], "near": "white"}


def resize(src, out, width=None, scale=None):
    """Resizes with Lanczos; used after the upscaler, which always makes 4x, to land on the target width."""
    image = Image.open(src)
    w, h = image.size
    target = int(width) if width else round(w * float(scale or 1))
    height = round(h * target / w)
    image.resize((target, height), Image.LANCZOS).save(out, optimize=True)
    return {"size": [target, height], "from": [w, h], "filter": "lanczos"}


def frames(src, out, desktop=1280, phone=640, quality=80, alpha=100):
    """WebP frames for the web: every frame at the desktop width, every other frame at the phone width, and the first
    frame as the poster. Widths never exceed the rendered width. Writes sequence.json in the out folder.
    `alpha` is the WebP alpha quality: 100 keeps the alpha lossless. A transparent render with a soft contact shadow
    (a Cycles shadow catcher) carries a noisy alpha that is most of each frame's bytes; 60 to 80 cuts a frame to about
    a third with no visible change on the object's edges (sandbox/journey-proof, 2026-11-14)."""
    names = sorted(f for f in os.listdir(src) if re.match(r"^frame-\d{4}\.(png|webp|jpe?g)$", f))
    if not names:
        raise SystemExit(f"no frame-0001.png and up in {src}")
    w, h = Image.open(os.path.join(src, names[0])).size
    sets = {"desktop": (names, min(int(desktop), w)), "phone": (names[::2], min(int(phone), w))}
    manifest = {"count": {}, "size": {}, "pattern": {}, "pad": 4, "start": 1, "bytes": {}, "quality": int(quality), "alpha": int(alpha), "source": [w, h]}

    def save(name, path, width):
        image = Image.open(os.path.join(src, name)).convert("RGBA")
        height = round(h * width / w)
        if width != w:
            image = image.resize((width, height), Image.LANCZOS)
        image.save(path, "WEBP", quality=int(quality), alpha_quality=int(alpha), method=4)
        return os.path.getsize(path), [width, height]

    for key, (chosen, width) in sets.items():
        folder = os.path.join(out, key)
        os.makedirs(folder, exist_ok=True)
        total = 0
        for i, name in enumerate(chosen):
            size, dims = save(name, os.path.join(folder, f"frame-{i + 1:04d}.webp"), width)
            total += size
        manifest["count"][key] = len(chosen)
        manifest["size"][key] = dims
        manifest["pattern"][key] = f"{key}/frame-{{index}}.webp"
        manifest["bytes"][key] = total
    poster, _ = save(names[0], os.path.join(out, "poster.webp"), sets["desktop"][1])
    manifest["poster"] = "poster.webp"
    manifest["bytes"]["poster"] = poster
    manifest["bytes"]["total"] = sum(manifest["bytes"].values())
    with open(os.path.join(out, "sequence.json"), "w", encoding="utf-8", newline="\n") as f:
        f.write(json.dumps(manifest, indent=2) + "\n")
    return manifest


def usage_error(message):
    """Invalid input: exit code 2 with the message on stderr (image-tools.mjs passes it on)."""
    sys.stderr.write(f"{message}\n")
    sys.exit(2)


GRADE_FLAGS = {
    "--tint", "--tint-strength", "--duotone", "--duotone-strength",
    "--rim", "--rim-width", "--rim-softness", "--rim-angle", "--rim-strength",
    "--motion-blur", "--motion-angle", "--motion-falloff",
}


def parse_hex(text):
    value = str(text).strip().lstrip("#")
    if len(value) == 3:
        value = "".join(c * 2 for c in value)
    if not re.fullmatch(r"[0-9a-fA-F]{6}", value):
        usage_error(f"not a hex color: {text}")
    return tuple(int(value[i:i + 2], 16) / 255.0 for i in (0, 2, 4))


def number(flags, name, default, low=None, high=None):
    raw = flags.get(name)
    if raw is None:
        return default
    try:
        value = float(raw)
    except ValueError:
        usage_error(f"{name} needs a number, got {raw}")
    if (low is not None and value < low) or (high is not None and value > high):
        usage_error(f"{name} must be between {low} and {high}, got {raw}")
    return value


def luminance(rgb):
    """Rec. 709 luminance of an RGB array in 0..1, shape (h, w)."""
    return rgb[..., 0] * 0.2126 + rgb[..., 1] * 0.7152 + rgb[..., 2] * 0.0722


def gaussian(arr, sigma):
    """Separable Gaussian blur of a 2D float array; the edges repeat so a border does not darken."""
    import numpy as np

    if sigma <= 0:
        return arr
    r = int(np.ceil(3 * sigma))
    xs = np.arange(-r, r + 1, dtype=np.float32)
    k = np.exp(-(xs ** 2) / (2 * sigma * sigma))
    k /= k.sum()
    h, w = arr.shape
    p = np.pad(arr, ((r, r), (0, 0)), mode="edge")
    tmp = np.zeros_like(arr)
    for i in range(2 * r + 1):
        tmp += k[i] * p[i:i + h, :]
    p = np.pad(tmp, ((0, 0), (r, r)), mode="edge")
    out = np.zeros_like(arr)
    for i in range(2 * r + 1):
        out += k[i] * p[:, i:i + w]
    return out


def erode(arr, steps):
    """Erodes a 2D float array by `steps` pixels, alternating a cross and a square (an octagon, close to a disc).
    The edges repeat, so a subject that touches the canvas border gets no rim along the border."""
    import numpy as np

    h, w = arr.shape
    for i in range(steps):
        p = np.pad(arr, 1, mode="edge")
        out = np.minimum(arr, np.minimum(np.minimum(p[0:h, 1:w + 1], p[2:h + 2, 1:w + 1]), np.minimum(p[1:h + 1, 0:w], p[1:h + 1, 2:w + 2])))
        if i % 2 == 1:
            out = np.minimum(out, np.minimum(np.minimum(p[0:h, 0:w], p[0:h, 2:w + 2]), np.minimum(p[2:h + 2, 0:w], p[2:h + 2, 2:w + 2])))
        arr = out
    return arr


def tint_effect(rgb, color, strength):
    """Grade toward one hue: a ramp black to the tint to white, with the tint at its own luminance."""
    import numpy as np

    tint = np.array(color, dtype=np.float32)
    lt = float(luminance(tint[None, None, :])[0, 0])
    lum = luminance(rgb)[..., None]
    low = tint * (lum / max(lt, 1e-6))
    high = tint + (1.0 - tint) * ((lum - lt) / max(1.0 - lt, 1e-6))
    ramp = np.where(lum <= lt, low, high)
    return rgb * (1.0 - strength) + np.clip(ramp, 0, 1) * strength


def duotone_effect(rgb, shadow, light, strength):
    import numpy as np

    lum = luminance(rgb)[..., None]
    s, l = np.array(shadow, dtype=np.float32), np.array(light, dtype=np.float32)
    return rgb * (1.0 - strength) + (s + (l - s) * lum) * strength


def rim_effect(rgb, alpha, color, width, softness, angle, strength):
    """A colored rim light along the alpha edge: the band just inside the edge, blurred, times how much the edge
    faces the light, limited to the subject's alpha, screen-blended."""
    import numpy as np

    band = np.clip(alpha - erode(alpha, int(round(width))), 0, 1)
    mask = gaussian(band, softness / 2.0)
    smooth = gaussian(alpha, max(2.0, width / 2.0))
    gy, gx = np.gradient(smooth)
    nx, ny = -gx, -gy  # outward: alpha falls toward the outside
    mag = np.hypot(nx, ny)
    valid = mag > 1e-4
    nx = np.where(valid, nx / np.where(valid, mag, 1.0), 0.0)
    ny = np.where(valid, ny / np.where(valid, mag, 1.0), 0.0)
    theta = np.radians(angle)  # the light comes FROM this angle, clockwise from up; image y points down
    facing = np.clip(nx * np.sin(theta) + ny * -np.cos(theta), 0, 1)
    weight = (mask * facing * alpha * strength)[..., None]
    col = np.array(color, dtype=np.float32)
    return rgb + (1.0 - rgb) * col * weight


def line_kernel(length, angle):
    """Weights of a line of `length` px at `angle` (0 horizontal, 90 vertical) as {(dy, dx): weight}, splatted
    bilinearly so a diagonal line is smooth, and normalised to 1."""
    import math

    kernel = {}
    half = (length - 1) / 2.0
    samples = max(int(math.ceil(length * 2)) + 1, 3)
    c, s = math.cos(math.radians(angle)), math.sin(math.radians(angle))
    for i in range(samples):
        t = -half + (2 * half) * i / (samples - 1)
        fx, fy = t * c, -t * s
        x0, y0 = math.floor(fx), math.floor(fy)
        for dy, wy in ((y0, 1 - (fy - y0)), (y0 + 1, fy - y0)):
            for dx, wx in ((x0, 1 - (fx - x0)), (x0 + 1, fx - x0)):
                if wx * wy > 0:
                    kernel[(dy, dx)] = kernel.get((dy, dx), 0.0) + wx * wy
    total = sum(kernel.values())
    return {k: v / total for k, v in kernel.items()}


def motion_blur_effect(rgb, alpha, length, angle, falloff):
    """A directional blur of premultiplied RGBA (alpha too, so the edges do not darken). With a falloff above 0
    the blur is strongest at the farthest subject pixel from the alpha centroid and weaker toward it."""
    import numpy as np

    h, w = alpha.shape
    premult = np.concatenate([rgb * alpha[..., None], alpha[..., None]], axis=2).astype(np.float32)
    kernel = line_kernel(length, angle)
    r = max(max(abs(dy), abs(dx)) for dy, dx in kernel)
    padded = np.pad(premult, ((r, r), (r, r), (0, 0)), mode="edge")
    blurred = np.zeros_like(premult)
    for (dy, dx), weight in kernel.items():
        blurred += weight * padded[r + dy:r + dy + h, r + dx:r + dx + w, :]
    if falloff > 0:
        ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
        total = float(alpha.sum())
        cx, cy = ((float((alpha * xs).sum()) / total, float((alpha * ys).sum()) / total) if total > 0 else ((w - 1) / 2.0, (h - 1) / 2.0))
        dist = np.hypot(xs - cx, ys - cy)
        inside = alpha > 0.02
        far = float(dist[inside].max()) if inside.any() else float(dist.max())
        near = np.clip(dist / max(far, 1e-6), 0, 1)
        mix = (1.0 - falloff * (1.0 - near))[..., None]  # 1 everywhere at falloff 0; 0 at the centroid at falloff 1
        blurred = premult * (1.0 - mix) + blurred * mix
    out_alpha = np.clip(blurred[..., 3], 0, 1)
    safe = np.where(out_alpha > 1e-5, out_alpha, 1.0)[..., None]
    out_rgb = np.where(out_alpha[..., None] > 1e-5, blurred[..., :3] / safe, 0.0)
    return np.clip(out_rgb, 0, 1), out_alpha


def grade(src, out, flags):
    """Unifies a cut-out with its plate: a tint or a duotone, then a rim light, then a motion blur, in that order.
    The canvas size never changes; alpha is untouched except by the motion blur."""
    import numpy as np

    unknown = sorted(set(flags) - GRADE_FLAGS)
    if unknown:
        usage_error(f"unknown flag for grade: {', '.join(unknown)}")
    if "--tint" in flags and "--duotone" in flags:
        usage_error("--tint and --duotone cannot be combined")
    if not any(k in flags for k in ("--tint", "--duotone", "--rim", "--motion-blur")):
        usage_error("grade needs at least one effect: --tint, --duotone, --rim, or --motion-blur")
    effects = []
    if "--tint" in flags:
        effects.append({"effect": "tint", "color": flags["--tint"], "strength": number(flags, "--tint-strength", 0.5, 0, 1)})
    if "--duotone" in flags:
        parts = flags["--duotone"].split(",")
        if len(parts) != 2:
            usage_error("--duotone needs <#shadow>,<#light>")
        effects.append({"effect": "duotone", "shadow": parts[0].strip(), "light": parts[1].strip(), "strength": number(flags, "--duotone-strength", 1.0, 0, 1)})
    if "--rim" in flags:
        effects.append({
            "effect": "rim", "color": flags["--rim"], "width": number(flags, "--rim-width", 6, 1, 200),
            "softness": number(flags, "--rim-softness", 4, 0, 200), "angle": number(flags, "--rim-angle", 315),
            "strength": number(flags, "--rim-strength", 0.8, 0, 1),
        })
    if "--motion-blur" in flags:
        effects.append({
            "effect": "motion-blur", "length": number(flags, "--motion-blur", 0, 1, 1000),
            "angle": number(flags, "--motion-angle", 0), "falloff": number(flags, "--motion-falloff", 0.0, 0, 1),
        })
    image = Image.open(src)
    image.load()
    has_alpha = "A" in image.getbands() or "transparency" in image.info
    rgba = np.asarray(image.convert("RGBA"), dtype=np.uint8)
    alpha8 = rgba[..., 3].copy()
    if any(e["effect"] == "rim" for e in effects) and (not has_alpha or int(alpha8.min()) == 255):
        usage_error("rim needs a cut-out with an alpha channel")
    rgb = rgba[..., :3].astype(np.float32) / 255.0
    alpha = alpha8.astype(np.float32) / 255.0
    for e in effects:
        if e["effect"] == "tint":
            rgb = tint_effect(rgb, parse_hex(e["color"]), e["strength"])
        elif e["effect"] == "duotone":
            rgb = duotone_effect(rgb, parse_hex(e["shadow"]), parse_hex(e["light"]), e["strength"])
        elif e["effect"] == "rim":
            rgb = rim_effect(rgb, alpha, parse_hex(e["color"]), e["width"], e["softness"], e["angle"], e["strength"])
        else:
            rgb, alpha = motion_blur_effect(rgb, alpha, e["length"], e["angle"], e["falloff"])
            alpha8 = np.round(alpha * 255).astype(np.uint8)
        rgb = np.clip(rgb, 0, 1)
    result = np.concatenate([np.round(rgb * 255).astype(np.uint8), alpha8[..., None]], axis=2)
    final = Image.fromarray(result)
    if not has_alpha:
        final = final.convert("RGB")
    if out.lower().endswith(".webp"):
        final.save(out, "WEBP", quality=92, alpha_quality=100, method=4)
        fmt = "webp"
    else:
        final.save(out)
        fmt = "png"
    import PIL

    return {"effects": effects, "size": list(final.size), "format": fmt, "versions": {"python": sys.version.split()[0], "pillow": PIL.__version__, "numpy": np.__version__}}


def main(argv):
    if len(argv) < 3 or argv[0] not in ("cutout", "depth", "resize", "frames", "grade"):
        raise SystemExit(__doc__)
    command, src, out = argv[0], argv[1], argv[2]
    flags = {argv[i]: argv[i + 1] for i in range(3, len(argv) - 1, 2)}
    started = time.time()
    if command == "grade":
        info = grade(src, out, flags)
    elif command == "cutout":
        info = cutout(src, out, trim=flags.get("--trim"), matte=flags.get("--matte"))
    elif command == "frames":
        info = frames(src, out, desktop=flags.get("--desktop", 1280), phone=flags.get("--phone", 640), quality=flags.get("--quality", 80), alpha=flags.get("--alpha", 100))
    elif command == "resize":
        info = resize(src, out, width=flags.get("--width"), scale=flags.get("--scale"))
    else:
        info = depth(src, out, size=int(flags.get("--size", 518)))
    info.update(tool=command, seconds=round(time.time() - started, 1))
    print(json.dumps(info))


if __name__ == "__main__":
    main(sys.argv[1:])
