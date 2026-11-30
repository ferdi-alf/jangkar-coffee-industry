---
name: asset-tools
type: reference
scope: global
version: 0.9.0
status: draft
description: Tools an agent runs to make the assets a design needs before asking Ferdi - a media decision first (photo, generated image, cut-out and 2.5D layers, 3D only when the design needs it, presented still and moved only by a trigger), a line per object on what its form, material, and count mean in the content, the recipe "a layered hero from images" (plate, subject and reading group, unify with image-tools grade), then code, Blender for products, photoreal stills, and seamless video loops, FreeCAD for exact forms dressed in Blender, local image generation, a local cut-out and depth map for 2.5D, the cloud only with Ferdi's approval per batch, combinations of them, and an asset request as the last step; with detection, commands, product lighting on the page, a visual inspection and check-glb before a model ships, budgets, licenses, and provenance.
depends_on: [visual-assets, creative-visuals, external-resources, agent-tool-safety, asset-request, threejs, ui-resources, taste-profile]
stacks: []
verification: "Every generated asset has a provenance file next to it and a row in docs/design/asset-manifest.md, every shipped GLB passes check-glb with a recorded visual inspection, a cloud generation carries Ferdi's approval in its provenance, and an asset request is written only after the local tools were tried or are missing"
---

# Asset tools

The scenes of the cinematic layer and the illustrations of a dashboard need assets. Ferdi (2026-11-09): local first, the cloud when needed, combine them, and manual when the agent cannot make it. Ferdi (2026-11-10): Blender on the machine so 3D looks its best, and the tools combined with the UI libraries, never one instead of the other. The order:

1. **Code.** CSS, SVG, canvas, and shaders (`references/frontend/visual-assets.md`, Decision), or an animated piece from a UI library (`references/frontend/ui-resources.md`). Most light, gradients, particles, and abstract forms are code.
2. **Local tools on the machine.** Blender for products, photoreal stills, and video loops; FreeCAD for forms with exact dimensions; local image generation for hero images, backgrounds, textures, labels, and small details.
3. **The cloud,** when the local model cannot make it (a convincing person, a complex product photo, a style it handles poorly), only after Ferdi says yes for that batch: it costs money and sends the prompt out.
4. **Combine.** A generated image as the base with code on top (a duotone, a mask, particles sampled from its alpha), a generated label on a Blender model, a Blender product in front of a library background.
5. **An asset request to Ferdi** (`templates/asset-request.md`) when none of the above can make it, or the tools are missing and Ferdi has not set them up. The slot gets the "aset menyusul" marker (`visual-assets.md`, "When an image is needed").

**Stage 5 (Must, ADR-0063):** it starts with `node .workbench/skills/creative-mode/scripts/asset-tools-status.mjs --smoke --json docs/design/asset-tools.json`. With no usable tool, or a failing tool the direction needs, the agent stops and asks Ferdi; a placeholder is never allowed in a slice.

## Which tool for which asset

| The page needs | Tool | What comes out |
| --- | --- | --- |
| Light, gradients, particles, abstract forms | Code, or an animated background from a UI library | CSS, SVG, canvas, shader |
| A product the page shows: can, bottle, jar, cup, phone, tablet, card, box | Blender `turned.py` or `shell.py` | GLB for three.js, a transparent still, a contact sheet |
| A photoreal product shot, a poster, the still frame of a 3D scene | A Blender still of the same model | PNG or WebP with its contact shadow |
| A cinematic video background (the GetLayers kind) | Blender `loop.py` | WebM and MP4 that loop seamlessly, and a poster |
| A form with exact dimensions: an enclosure, a bracket, an architectural piece | FreeCAD, then Blender `dress.py` for its materials | GLB |
| A hero image, a background, a texture, a label, small polish details | Local image generation | PNG, then WebP or AVIF |
| A subject separated from its photo, for layers or a stage | Local cut-out (`image-tools.mjs cutout`) | PNG with alpha |
| Depth from one image, for parallax or a gentle displacement | Local depth map (`image-tools.mjs depth`) | Greyscale PNG, near is white |
| An organic subject: a person, cloth, a shoe, a plant | Local image generation, or a step of "When there is no 3D model" (`creative-visuals.md`) | Image, particles, 2.5D layers |
| A brand logo or the client's own product | The client's files; technology logos through 21st.dev `search_logo` (`ui-resources.md`) | - |
| A complex machine or object that a modelling template cannot reach (an engine, a vehicle part), when the brief or Ferdi allows it | An openly licensed 3D model (CC0 or CC-BY), processed in Blender (see below) | GLB that passes `check-glb`, with its attribution |

**Openly licensed 3D models (Must when used, FB-0028, Ferdi 2026-11-24).** Use one only when the brief or Ferdi's kickoff answer allows it. Then:
- Verify the license on the model's own source page, never from a search result or a mirror. Record the page URL, the author, the license with its version, and the date you checked it.
- Accept CC0 and CC-BY only. Reject NC, ND, "editorial use", unknown licenses, and any model that carries a real logo, badge, or brand mark.
- Process it in Blender (`dress.py` materials, scale, origin, decimation, and texture size), so that it passes `check-glb` and holds its silhouette at the largest display size.
- Write the attribution into the provenance file next to the GLB and into `docs/design/asset-manifest.md` (Sumber, Lisensi, Atribusi).
- For CC-BY, the page shows the attribution on a credits page or in a credits section the visitor can reach.
- Record the SHA-256 of the original download in the provenance file, so a later run can fetch the same file and match it.

## Media first: what the design needs

Pick the medium from what the section needs to show, never from the tools the workbench happens to have (Ferdi, 2026-11-10: not everything is 3D; start from an image and work it toward depth). The cheapest medium that carries the idea wins:

| The section needs | Medium | Why |
| --- | --- | --- |
| A product that photographs well, a place, food, people | A photo or a generated image, cut out and composed in layers (2.5D): the subject, its shadow, the ground, a soft parallax | Real light and material at no modelling cost; the perfume bottle and house kind of page |
| Depth from one image (architecture, a landscape, a product shot) | The image with its depth map: layers or a gentle displacement on pointer or scroll | Feels 3D, stays an image |
| A product the visitor turns, configures, or inspects; a camera move a photo cannot give | A 3D model (Blender or FreeCAD, then `dress.py`), presented still and composed | 3D earns its cost only here |
| Packaging with an exact label, many consistent angles | Blender stills or a rendered turntable | Exact and consistent, without live WebGL |
| A cinematic background | A rendered video loop, a library background, or a shader | Motion without a model |
| Lines, diagrams, patterns | Code (SVG, CSS, canvas) | Exact and themeable |

**3D is presented, not spun.** A model is composed once (its pose, camera, light, crop, and place against the headline) and holds that pose. The pose is a decision, never upright by default (taste profile S-26): tilted along the diagonal, often in a three-quarter view. It moves only on a trigger: the scroll (a scrubbed turn or a section transition), a pointer tilt of at most about 8 degrees, a drag the visitor controls, a configurator, or one entrance. No continuous 360-degree turn without a control or a purpose (taste profile S-22). Between triggers it may breathe: a float of 4 to 8 px or about 2 degrees over 6 to 8 s (`references/frontend/motion.md`, Hero motion language).

## Meaning before material

Ferdi (2026-11-14, taste profile S-35), on an RP4 direction that stacked plates of glass, aluminium, and iron: "apa esensi atau konotasi yang ingin disampaikan melalui objek-objek tersebut? Apa hubungannya dengan konten yang sedang ditampilkan?" A variety of materials is not a meaning.

For every object of a visual, write one line on what its form, its material, and its count stand for in the content, before it is modelled or generated. The lines go into the direction (`direction.md`) and are shown at the direction gate in plain words (must):

| Object | Form | Material | Count | Stands for |
| --- | --- | --- | --- | --- |
| Contoh: sorting bins of a waste bank | Open bins of one shape, each with its label strip | One recycled plastic for all, because the categories are peers; only the label strip differs | Five, because the bank accepts five waste categories | Each bin is one category a member deposits; the row of bins is the bank's intake |

An object whose line cannot be written is decoration and leaves, or it becomes atmosphere (light, particles) that claims no meaning. Different materials side by side need different meanings; materials chosen to look rich are rejected at the gate.

## HD by default

Quality first (taste profile S-27, `references/frontend/visual-assets.md`, Quality first, then loading). Every tool here makes its output at least twice the size it is shown at:

| Output | Default | To reach 2x |
| --- | --- | --- |
| A generated image | 1536 x 864 (`generate-image.mjs`), about 1.3 megapixels; 1920 x 1088 also comes out clean (114 s on Ferdi's laptop, 2026-11-10, against 62 s) | `image-tools.mjs upscale --width <2x the display width>` (Image tools, below), about 18 s from 1536 to 2880 px, then inspect a 100% crop |
| A Blender still | 2048 px square (`SIZE`), or `WIDTH` and `HEIGHT` for another frame; the camera fits the subject to the shorter side | Raise `SIZE` until the subject itself covers twice its display size |
| A Blender loop | 1920 x 1080 (`SIZE` of `loop.py`) | 2560 x 1440 for a full-bleed hero band |
| A GLB | Textures up to 4096 px, the silhouette smooth at the largest display size | `check-glb` fails only past 5 MB, 500,000 triangles, or 4096 px textures, and warns over 2 MB to name a loading strategy |
| Particles and scenes | The capped device pixel ratio of `references/frontend/creative-visuals.md`, with antialiasing | The density that makes the form read on desktop; fewer particles only on weak devices |

A file that is heavy is not a defect; a file that is soft is. Shrinking a file below what its display size needs costs quality the visitor sees (Entri 2f: a 24 KB background behind a 1440 px hero).

## Combine: the hero mixes its sources

The libraries and the local tools work together, never one instead of the other (Ferdi, 2026-11-10). A hero takes one of these mixes; the directions of a gate use different ones (`skills/design-direction/SKILL.md`, step 4), each checked against `references/frontend/taste-profile.md`:

| Mix | Layers, back to front | Fits |
| --- | --- | --- |
| A. Library background + generated subject | An animated background from a UI library (aurora, beams, silk, grid; adapted to the hue and the ambient controller), then the subject and small polish made locally (a generated cut-out on a flat ground, glints, a texture) | A product or a service with one clear subject |
| B. Generated hero image | A full generated scene in the palette hue, a scrim or a duotone in code for the text, a text effect from a library on the headline, a slow drift or light sweep in code | Brands with a mood or a place to show; the hero image references Ferdi collected |
| C. Rendered video loop | A Blender `loop.py` loop behind glass UI and the copy, its poster as the still frame | The GetLayers kind of cinematic page |
| D. 3D product | A Blender model in three.js with product lighting, in front of a library background or a Blender still of the same stage | A physical product the visitor should turn and inspect |
| E. Layered hero from images | A plate (a color field, a sky photo, a fluid gradient), a cut-out subject across the structure with the reading group, then the unify step (A layered hero from images, below) | Modern still directions; brands with a person, a place, or a product that photographs well (IMG_4983) |

Whatever the mix, the palette carries the light (S-03: hues that sit together, never mixed inside a UI element), the subject keeps its real size against the headline (S-15), and the phone gets a layered hero (S-16).

## Finding the tools

| Tool | Where the scripts look | Set up |
| --- | --- | --- |
| Blender 5.x (`blender`) | `BLENDER_PATH`; `~/Tools/blender/blender-*` (newest first); `C:\Program Files\Blender Foundation\Blender *`; `/Applications/Blender.app`; `blender` on PATH | Once per machine, with Ferdi's OK: `node <workbench>/scripts/setup-blender.mjs` (Blender 5.2.3 LTS portable, a 406 MB download checked against its sha256, about 1.3 GB unpacked, no admin rights). Installed on Ferdi's laptop on 2026-11-10 |
| FreeCAD 1.x (`freecadcmd`) | `FREECAD_CMD`; `C:\Program Files\FreeCAD*\bin\freecadcmd.exe`, newest first; `/Applications/FreeCAD.app/Contents/Resources/bin/freecadcmd`; `freecadcmd` on PATH | Installed by Ferdi; the agent never installs it |
| Local images: stable-diffusion.cpp with Z-Image-Turbo | `WORKBENCH_AI_DIR`, else `~/Tools/workbench-ai` (`sd-cpp/` and `models/`) | Once per machine, by Ferdi or with his OK: `node <workbench>/scripts/setup-local-image.mjs` (about 7.6 GB, pinned versions and sha256; `--vulkan` without an NVIDIA GPU) |
| Image tools: cut-out (BiRefNet lite, MIT), depth (Depth Anything V2 Small, Apache-2.0), and upscale (Real-ESRGAN x4plus, BSD-3-Clause) | `WORKBENCH_AI_DIR`, else `~/Tools/workbench-ai` (`py/`, `models/`, and `upscale/`) | Once per machine, with Ferdi's OK: `node <workbench>/scripts/setup-image-tools.mjs` (a Python environment with onnxruntime, numpy, and Pillow, two models of about 0.4 GB, and the upscaler, a 45 MB zip; installed on Ferdi's laptop on 2026-11-10) |
| Cloud images: Muapi | `MUAPI_API_KEY` in the environment | Ferdi's account and key; never in a file of the repository |

## Blender: products, stills, and loops

    node .workbench/skills/creative-mode/scripts/blender-model.mjs .workbench/skills/creative-mode/scripts/blender/turned.py --glb public/models/can.glb --still public/images/can.png --preview docs/design/assets/can-sheet.png

Parameters are environment variables, as with FreeCAD (`$env:PRESET = "bottle"` in PowerShell). The palette hue is `HUE` (a hex color such as `#6c4dff`), not `COLOR`: npm sets `COLOR` for every script it runs. Outputs: `--glb`, `--still` (a transparent PNG or WebP with its contact shadow), `--preview` (the contact sheet of four views for the inspection), `--video` (repeat it for `.webm` and `.mp4`), `--poster`, and `--sequence <folder>` (a subject move as numbered frames for a canvas scrubbed by scroll: `FRAMES`, `MOVE=turn|push|assembly`, `FRAME_SIZE`, then `image-tools.mjs frames` packs them; `scroll-journey.md`, Techniques). The runner writes `<file>.json` next to every output (a sequence keeps its record as `sequence.json` inside its folder) with the template, its parameters, the Blender version, the engine, the device, the material classes, and an empty inspection.

| Template | Makes | Parameters |
| --- | --- | --- |
| `turned.py` | Products turned from a side profile, with the details that make them real: `can` (355 ml: rolled rim, neck, countersunk lid, tab and rivet, domed base), `bottle` (glass with wall thickness, crown cap), `jar` (body and lid), `cup` (open, with wall thickness) | `PRESET`, or `PROFILE` ("r,z;..." in mm) with `BAND`; `HUE`, `LABEL`, `MATERIAL`, `SEGMENTS` |
| `shell.py` | Rounded slabs: `phone` (frame, screen, camera with lenses), `tablet`, `card` (printed face), `box` (printed all round) | `PRESET`, `WIDTH`, `HEIGHT`, `DEPTH`, `RADIUS`, `EDGE`, `HUE`, `SCREEN`, `LABEL`, `MATERIAL` |
| `dress.py` | Smooth normals with crisp edges, UVs, and real materials for a model made elsewhere: a FreeCAD GLB, an OBJ, an STL | `SOURCE`, `MATERIAL`, `MATERIALS` ("part=preset,..."), `HUE`, `ANGLE`, `SCALE` |
| `swatches.py` | One bevelled sample part per close-range material preset, to judge them against a reference (taste profile L-15) | `PRESETS`, `BAKE`, `HEAT`, `HUE`, `BEVEL` |
| `loop.py` | A seamless abstract background in one hue: `ribbons`, `waves`, `orbs`, `rings`; every motion completes whole cycles, so the last frame flows into the first | `KIND`, `HUE`, `THEME`, `SECONDS`, `FPS`, `SIZE`, `ENGINE`, `SAMPLES`, `SEED` |

Every product template also takes `STAGE` (none, round, stepped), `THEME`, `SIZE` (or `WIDTH` and `HEIGHT`) and `SAMPLES` for the still, `AZIMUTH` and `ELEVATION` for the camera, `TILT` (degrees in the picture plane, positive leans the top to the right) and `LEAN` (degrees, positive tips the top toward the camera) for the pose of the stills, with `STAGE=none` because a posed product floats and the page gives it its shadow, `EXPOSURE`, `VIEW` (`neutral` by default, or `agx`), `HDRI` (an equirectangular file, for example CC0 from Poly Haven after the license check), and `EXPORT_STAGE=1` to ship the pedestal in the GLB.

What the templates do that a primitive does not:
- **Real shapes in real sizes.** Profiles in millimetres from the real object: the can is 66 by 122 mm with its rim, neck, and lid.
- **Materials by class,** from the presets of `wb_studio.py`, recorded in the provenance file and held to their ranges by `check-glb`:

  | Class | Presets | Holds |
  | --- | --- | --- |
  | `metal` | `aluminium`, `chrome`, `painted-metal`, `cast-aluminium`, `brushed-metal`, `polished-steel`, `black-anodized` | metallic 0.9 to 1, roughness 0.03 to 0.55 |
  | `glass` | `glass`, `frosted-glass` | transmission 0.9 to 1 |
  | `paint` | `printed` (ink under a clear coat, like a can label), `wrinkle-paint` | metallic 0.1 at most |
  | `coated` | `screen` (the dark coated glass of a display), `carbon-weave` (a dielectric under a clear coat) | metallic 0.1 at most |
  | `plastic` | `plastic-gloss`, `plastic-matte`, `satin`, `rubber` | metallic 0.1 at most |
  | `ceramic`, `paper` | `ceramic`, `paper` | metallic 0.1 at most |

- **Close-range materials, edges, and baked detail (taste profile L-15).** A main 3D object has to hold up close: every part reads as its own material, with edges that catch a highlight and detail that survives the export. The presets, each with the procedural detail `bake_detail()` paints into maps:

  | Preset | Class | Start values | Baked detail |
  | --- | --- | --- | --- |
  | `wrinkle-paint` | paint | roughness 0.42, coat 0.35, color from the direction's hue | normal map from ridged noise and Voronoi edges |
  | `cast-aluminium` | metal | #b9bcc0, roughness 0.42 | sand-cast normal map |
  | `brushed-metal` | metal | #c9ccd1, roughness 0.28, anisotropic 0.7 | streaked roughness map (G roughness, B metallic) and a faint normal |
  | `polished-steel` | metal | #d4d6da, roughness 0.1 | optional heat tint (`heat=True`): gold, then blue, along the part's V from the flange |
  | `carbon-weave` | coated | #121316, coat 1.0, coat roughness 0.03 | 2x2 twill into the base color and the normal map |
  | `black-anodized` | metal | #1d1f22, roughness 0.35 | none |

  **Bake rule.** Procedural Blender nodes do not export to glTF, so every detail is baked to image maps: `material(name, preset, bake=2048)` (or `bake_detail()`), 2048 px for the main parts and smaller for tests and sheets (`BAKE=512`). The maps are tileable and `detail_uv(obj)` sets UVs at real scale (`tile_mm` per tile), so the grain keeps its size on a part of any size. On the web, compress the textures to KTX2: UASTC for normal maps, ETC1S is enough for color (`gltf-transform optimize --texture-compress ktx2`); an uncompressed 2K normal map is several MB and fails `check-glb`'s 5 MB limit. With a baked roughness map `check-glb` reads the channels, not the factor, so the roughness range is not checked for that material.

  **Edge rule.** `bevel_edges(obj)` puts a bevel of 0.6 to 1 mm (clamped to that range) with 2 segments and weighted normals on every hard edge, applied before the GLB, so a crisp edge catches a highlight at any distance.

  **Check.** `blender/swatches.py` makes one bevelled sample per preset (`PRESETS`, `BAKE`, `HEAT`, `HUE`, `BEVEL`): run it with `--preview` and compare the contact sheet with `reference-images/inbox/v12-studio-floor-2026-11-25.jpg` (flat paint, no streaks, or no weave means a preset reads wrong), then `check-glb` on the `--glb`.

- **Labels and screens on UVs.** `LABEL` and `SCREEN` take an image, for example a label made with the local generator in the palette hue; without one the template prints a plain label in one hue. A screen glows like a screen (glTF emissive).
- **Product lighting placed around the camera:** the key from the side, two strip lights behind the sides for the long highlights along the edges, a dim fill, and a top light. The front of the product reflects the dim world, so a label keeps its color. The first version on 2026-11-10 put the key next to the camera, and its reflection washed a #6c4dff label to lavender; the powers are calibrated so a white label facing the key stays just under clipping.
- **Khronos PBR Neutral** as the view transform, which keeps product and brand colors as authored. The page uses `THREE.NeutralToneMapping`, the same curve, so the still and the live model match.
- **Cycles on the GPU** for stills (OptiX on an RTX card, with denoising), EEVEE for loops. Glass refracts cleanly only in Cycles: an EEVEE loop shows square artifacts on it, so `orbs` uses chrome and satin unless `ENGINE=cycles`.

Measured on Ferdi's laptop (RTX 4050, 6 GB, 2026-11-10), Blender's start included:

| Output | Time | Size |
| --- | --- | --- |
| The can with a generated label: GLB, a 1600 px Cycles still at 128 samples, and a contact sheet | 30 to 35 s | GLB 1.0 MB, 79 KB after `optimize --compress meshopt --texture-compress webp` |
| The label itself, from the local generator (1024 x 512) | 25 s | - |
| An 8 s loop at 30 fps and 1280 x 720 (EEVEE) to WebM, MP4, and a poster; the default is now 1920 x 1080, about twice the time | 100 to 115 s | WebM about 1 MB, MP4 about 0.8 MB |

Loops render with AgX (`VIEW=neutral` to change), a shallow depth of field (`FSTOP`, default 5.6), and EEVEE without screen-space ray tracing (`RAYTRACING=1` to turn it on). They are a starting point: the form, the color, and the light of a loop are art-directed per project, and the inspection looks at a frame of it like any still.

A product no template makes gets its own script in the project, written from the closest template: it imports `wb_studio` (the runner copies the module next to it) and ends with `wb.finish_product(parts, ...)`.

## Visual inspection

A file that loads is not yet an asset that looks right. The 0.32.0 test can loaded, drew, passed every layout check row, and looked like a cartoon: one flat color, no reflections, no label, no rim. Before a GLB or a still goes on a page:

1. Open the contact sheet from `--preview`: four views on a light floor, so shape, material, and shadow are visible.
2. Go through the checklist written into the provenance file (`inspection.checklist`): silhouette, material, light, grounding, surface, color.
3. Fix what fails (a parameter, the label image, the template) and render again.
4. Fill `inspection` in `<file>.json`: `verdict` (`lolos` or `perbaiki`), `by` (the model and effort that looked), and `notes` (what was checked, what remains).
5. Run the checker on the file that ships, after compression (copy the provenance next to it, or pass `--provenance`):

       node .workbench/skills/creative-mode/scripts/check-glb.mjs public/models/can.glb

   | Row | Fails when |
   | --- | --- |
   | `glb-mesh`, `glb-normals` | the file has no mesh, or a mesh has no normals |
   | `glb-materials` | a mesh has no material (glTF's default grey) or a material has no PBR values |
   | `glb-material-class` | a material leaves the range of its class (a warning when no class is recorded) |
   | `glb-uv` | a textured material sits on a mesh without UVs |
   | `glb-budget` | the file is over 5 MB, over 500,000 triangles, or holds a texture over 4096 px |
   | `glb-heavy` | (warning) the file is over 2 MB: name its loading strategy (after the first paint, in view, or on demand) and show the still first |
   | `glb-compressed` | (warning) a file over 300 KB is not compressed |
   | `glb-inspected` | the provenance file is missing or its inspection is not `lolos` |

A FreeCAD model goes through `dress.py` before its inspection: its own export has no materials, and `glb-materials` fails on it.

## FreeCAD: exact forms

    node .workbench/skills/creative-mode/scripts/freecad-model.mjs <model.py> --out public/models/<name>.glb

### Templates

Start from a template in `skills/creative-mode/scripts/freecad/`. A template changes through its parameters, so a model that cannot write CAD code still makes the form. Parameters are environment variables in millimetres; every template also takes `DEFLECTION` (smaller is smoother and heavier).

| Template | Makes | Parameters |
| --- | --- | --- |
| `ribbed-arch.py` | A ribbed arch, an architectural form for a light scene | `RIBS`, `RADIUS`, `THICKNESS`, `SPACING` |
| `pedestal.py` | A stepped pedestal or stage, round or square, for a product or a sculpture to stand on | `SHAPE` (round, square), `TIERS`, `WIDTH`, `STEP`, `HEIGHT`, `ROUND` |
| `revolve.py` | A solid turned from a side profile: can, bottle, vase, cup, lamp | `PRESET` (can, bottle, vase, cup) or `PROFILE` ("r,z;r,z;..."), `SMOOTH` |
| `rounded-shell.py` | A rounded slab: phone, tablet, card, speaker, product box | `WIDTH`, `HEIGHT`, `DEPTH`, `RADIUS`, `EDGE` |
| `ring.py` | One ring, or standing rings around the vertical axis like an armillary sphere | `RADIUS`, `TUBE`, `COUNT`, `TILT` |

    PRESET=bottle node .workbench/skills/creative-mode/scripts/freecad-model.mjs .workbench/skills/creative-mode/scripts/freecad/revolve.py --out public/models/bottle.glb

In PowerShell, set the parameter first: `$env:PRESET = "bottle"`. Measured on Ferdi's laptop (2026-11-09): every template exports in one to three seconds, from 73 KB (the can) to 1.7 MB (three rings) before compression. The runner records the parameters it was given in the provenance file.

Products of a kind the Blender templates make (a can, a bottle, a phone) come from Blender: their topology and UVs are cleaner than a tessellated CAD solid. FreeCAD is for the forms that need exact dimensions; dress them with `dress.py` (`SOURCE=public/models/part.glb`) before they go on a page.

A form no template makes gets its own script in the project, written from the closest template: build Part shapes (boxes, cylinders, tori, sweeps, fillets, booleans), tessellate, and export with `Import.export([obj], os.environ["OUT_FILE"])`.

- Without the GUI, `ImportGui` does not load and nothing triangulates a shape: call `shape.tessellate(<deflection>)` before the export. The runner fails an export under 1 KB, which is a file without a mesh.
- FreeCAD exports no materials. They come from `dress.py`, never from one flat color set in the page.
- Organic forms (a face, a plant, cloth, a shirt, a shoe) take particles from a photo, a generated image, or a step of "When there is no 3D model" (`references/frontend/creative-visuals.md`).

## From model to page

1. **Compress:** `npx @gltf-transform/cli@4.5.1 optimize in.glb out.glb --compress meshopt` (MIT). The ribbed arch went from 4.2 MB to 464 KB (2026-11-09). Compress for transfer, never for less detail: a heavy model is fine when it loads after the first paint or on demand, with its still first (`visual-assets.md`, Quality first, then loading).
   **A model whose parts move** (an explode vector, a piston, a door): plain `optimize` joins, flattens, instances and palettes, so the named nodes the scene moves vanish into one mesh. Keep them with `npx @gltf-transform/cli@4.5.1 optimize in.glb out.glb --compress meshopt --join false --flatten false --instance false --palette false --simplify false` (or `weld` then `meshopt`, which touches no node), and add `--texture-compress` as needed. Confirm: list the node names before and after (`inspect`, or read the `nodes` of the GLB JSON) and run `check-glb.mjs`. In the 2026-11-25 test, four named cubes came out of the default as one node (`Cover`) and out of the recipe as all four; identical materials still merge (dedup), so give a part its own look through different values, not only a different name.
2. **Load it with the decoder its compression needs.** A compressed file without its decoder does not load, and nothing on the page says why:

   | Compression | three.js | `<model-viewer>` |
   | --- | --- | --- |
   | `--compress meshopt` (the smallest, the default of `optimize`) | `new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)`, from `three/addons/libs/meshopt_decoder.module.js`; `useGLTF` in React Three Fiber wires it | Only after setting `ModelViewerElement.meshoptDecoderLocation`; it has no default |
   | `--compress quantize` | A plain `GLTFLoader`, no decoder | Works as is |
   | `--compress draco` | `setDRACOLoader(new DRACOLoader())` | Works; the decoder loads from Google's CDN |

   Details: `skills/threejs/references/threejs-loaders.md` and `threejs-asset-pipeline.md`.
3. **Frame it from its size.** glTF is in meters: a 140 mm pedestal is 0.14 units in three.js. Fit the camera to the model's bounding sphere (distance = radius / sin(fov / 2), plus a margin) and take the near and far planes from its size (`near = size / 100`, `far = size * 100`). A near plane of 1 clips a model this small entirely: zero draw calls and an empty canvas over the still frame (measured 2026-11-09).
4. **Light it like a product.** Keep the materials of the GLB and light them the way Blender did:
   - `scene.environment` from `RoomEnvironment` through `PMREMGenerator.fromScene`, or from the HDRI the still used (`skills/threejs/references/threejs-lighting.md`, Environment Lighting). Metal without an environment renders dark and flat;
   - `renderer.toneMapping = THREE.NeutralToneMapping`, the same curve as the still, with `toneMappingExposure` near 1;
   - a contact shadow under the model: a radial-gradient plane or a baked shadow image (three.js has no ContactShadows class).

   Never replace the model's materials with one flat `MeshStandardMaterial({ color })` lit by a hemisphere light: that is what made the 0.32.0 test can look like a cartoon.
5. **Still first, then live.** Show the Blender still of the same model, from the same camera, while the model loads, then crossfade to the live scene in 400 to 600 ms. A scene that pops in after loading looks broken.
6. **It holds its composed pose until a trigger moves it** (Media first, above); in three.js the pose is the model's rotation, since the GLB is exported upright: a scrubbed turn on scroll, a small pointer tilt, a drag, or one entrance. Whatever runs continuously around it (light, particles) is an ambient loop (`references/frontend/motion.md`, Ambient loops).
7. **Checked:** `check-glb` before it ships; the layout check fails the page when the model request fails or the loader throws (`page-errors`), and when the scene's canvas draws nothing over its still frame (`cinematic-scene-drawn`).

The comparison run (2026-11-10, `docs/evaluations/progress.md`, Entri 2d) kept the camera and changed one factor at a time on the same can: better page lighting alone made almost no difference, the Blender model with its label and materials made the largest one, and the Cycles still stayed above the live WebGL model, whose aluminium reflects the room environment and looks greyer. For a hero that only turns slowly, a Blender still with a little CSS motion, or a rendered turntable, can look better than live WebGL; live 3D earns its cost when the visitor turns or inspects the product.

The whole FreeCAD path was run on Ferdi's laptop (2026-11-09): `revolve.py` (can) and `pedestal.py`, compressed with meshopt, loaded by three.js with `setMeshoptDecoder`, the can turning as an ambient loop; the layout check passed at 1440 and 390 px. The first try drew nothing, because of a near plane of 1, and passed every row of that day's check; `cinematic-scene-drawn` was added for it. The can still looked like a cartoon, which is why Blender, the visual inspection, and `check-glb` exist.

## Images

    node .workbench/skills/creative-mode/scripts/generate-image.mjs --prompt "<subject, light, mood, hue>" --out public/images/<name>.png --width 1536 --height 864

What the local generator makes: hero images (a full scene, or a subject on a flat ground to cut out), background polish (a soft texture, a light field, a grain), labels and screens for Blender models, textures, and the small details that make a page feel finished (a glint, a prop from the product's story). For a hero, write the composition into the prompt: where the subject sits, the calm area the headline needs, the light direction, the one hue. Make the desktop frame (16:9 or 3:2) and the phone frame (4:5 or 9:16) as two images rather than cropping one. A gate shows one real image per direction in its preview (`skills/design-direction/SKILL.md`, step 5); the final set follows the chosen direction.

- Local first: stable-diffusion.cpp (MIT) with Z-Image-Turbo (Apache-2.0) and its Qwen3-4B text encoder (Apache-2.0), 8 steps, guidance 1.0, sizes in multiples of 16. On a 6 GB GPU the weights are offloaded to RAM and the VAE works in tiles. Measured on Ferdi's laptop (RTX 4050, 6 GB, 2026-11-09): 28 s for 1024 x 576 at 8 steps, model loading included; the first test, a white ribbed arch in a pale lavender valley with chrome spheres, came out usable as a light scene in one hue.
- The prompt describes the object, the light, the mood, and the palette hues; never a client name, a logo, or a real person (`rules/global/agent-tool-safety.md`). When the page needs one color story, the image is made in the palette hues or treated afterwards (a duotone, a mask).
- The cloud: `--cloud --model <muapi endpoint> --approval "<Ferdi's OK: date and batch>"` with `MUAPI_API_KEY` set; without the approval text the script refuses. The call follows open-generative-ai (MIT): `POST https://api.muapi.ai/api/v1/<endpoint>` with an `x-api-key` header, then polling `predictions/<id>/result` until the status is completed. It is untested until its first approved run, so read the model's page on muapi.ai for its price, license, and parameters first. Endpoints listed in open-generative-ai on 2026-11-09 include `bytedance-seedream-image` and `flux-2-klein-4b-turbo`.
- Every image gets `<file>.json` with its tool, model, license, prompt, seed, and size; copy it into `docs/design/asset-manifest.md`. Upscale it to twice its display size, then convert it to AVIF or WebP at a quality that shows no loss at 100% (`visual-assets.md`, Quality first, then loading).
- Video comes from Blender (`loop.py`) or from a still (a slow pan, a particle layer, a shader over the image); a generated video model is not set up yet.

## Image tools: cut-out, depth, and upscale

    node .workbench/skills/creative-mode/scripts/image-tools.mjs cutout public/images/can.png --out public/images/can-cut.png --trim 24
    node .workbench/skills/creative-mode/scripts/image-tools.mjs depth public/images/house.png --out public/images/house-depth.png
    node .workbench/skills/creative-mode/scripts/image-tools.mjs upscale public/images/room.png --out public/images/room@2x.png --width 2880
    node .workbench/skills/creative-mode/scripts/image-tools.mjs grade public/images/can-cut.png --out public/images/can-graded.png --rim "#6c4dff" --tint "#1a1f3a"

- **cutout** separates the subject (BiRefNet lite): the original pixels with the mask as alpha, trimmed to the subject with `--trim <px>`, the mask alone with `--matte <file>`. About 14 s for a 768 x 1024 image on Ferdi's laptop (CPU). It picks the salient object, so a product on a plinth comes out without the plinth.
- **depth** estimates relative depth (Depth Anything V2 Small): a greyscale map the size of the image, near is white. About 1 s.
- **upscale** brings a generated image to twice its display size (HD by default, above): Real-ESRGAN x4plus (BSD-3-Clause) on the GPU through Vulkan makes 4x, then Lanczos lands on `--width <px>`, or on twice the width without it (`--scale` for another factor). A few seconds for a 1536 px image on Ferdi's laptop. Upscale before the cut-out when the subject is shown large, and inspect a 100% crop of the result: an upscaler sharpens what is there and invents some texture.
- **grade** unifies a cut-out with its plate, with Pillow and numpy only (no model): `--tint <#hex> [--tint-strength 0.5]` or `--duotone <#shadow>,<#light> [--duotone-strength 1]` (not both), `--rim <#hex> [--rim-width 6] [--rim-softness 4] [--rim-angle 315] [--rim-strength 0.8]`, and `--motion-blur <px> [--motion-angle 0] [--motion-falloff 0]`. At least one effect is required; combined, they run in the fixed order tint or duotone, rim, motion blur, whatever the flag order. Output is PNG, or WebP when `--out` ends in `.webp`. The rim needs a cut-out with an alpha channel (an opaque image exits with code 2), and the canvas never grows, so a blur near the canvas edge is clipped: pad the cut-out first when the subject touches the edge (`cutout --trim <px>` already leaves a margin). Worked commands are under "A layered hero from images", below.
- Every output gets `<file>.json` with the model and its license; a grade records its effects with their parameters in the order applied, and the Python, Pillow, and numpy versions.

From an image to 2.5D (measured 2026-11-10: a generated can on a stone plinth, cut out and mapped in under a minute, looked more photographic than the Blender render):
1. Make or pick the image: a generated product on a plain or simple ground, a photo of the place.
2. Cut the subject out; keep the background as its own layer (or generate a clean one).
3. Compose in layers: background, the subject with a soft contact shadow, the type between or in front of them (`references/patterns/visual-patterns.md`, Composition moves).
4. Add depth only where it helps: a parallax of a few pixels on pointer or scroll, or a displacement from the depth map in a three.js plane (`references/frontend/creative-visuals.md`, 2.5D from one image). The still version is the composed image itself.

## A layered hero from images

The recipe behind IMG_4983 (`reference-images/design-reference/IMG_4983.md`; taste profile L-12): a modern hero with no 3D, no particles, and no scroll film, built in three stages. The stages are defaults; the rule on people is must.

| Stage | What is added | Tool |
| --- | --- | --- |
| 1. Plate | The ground and the navigation only: a color field with a radial light and a thin grid, a sky photo, or a fluid gradient. It must already look finished as an empty stage, and it is judged alone: a subject does not rescue a weak plate | `generate-image.mjs` for a photo plate, then `image-tools.mjs upscale`; CSS or a library background for a gradient or a grid |
| 2. Subject and reading group | The cut-out subject, large and at an unusual angle (a steep high angle, a small figure in a wide landscape, a figure in motion), placed across the structure: over the grid lines, the headline, or the wordmark. Then the headline, the lede, the actions, and a small glass card (`visual-composition.md`, Reading group) | `generate-image.mjs` for the pose and the angle, then `image-tools.mjs upscale` and `cutout` |
| 3. Unify and accent | The subject is tied to the plate: a rim light in the accent hue along its alpha edge, a grade toward the ground's color (a tint or a duotone), motion blur where the idea is speed. Then the accent on the main action and one label, and the corner information | `image-tools.mjs grade`, added in 0.36.0 (tint or duotone toward a hue, a rim light from the alpha edge, motion blur); CSS for the accent and the labels |

Stage 3 is what separates a pasted cut-out from a composed hero. The accent arrives last and in few places: the action, the rim, one label.

One worked command per effect, each on the cut-out of stage 2 (`<dir>` is `public/images`):

    # tint: the subject's whole tonal range leans toward the plate's hue, when it still looks pasted on
    node .workbench/skills/creative-mode/scripts/image-tools.mjs grade <dir>/can-cut.png --out <dir>/can-tint.png --tint "#1a3a6b" --tint-strength 0.35
    # duotone: shadows and lights become two plate colors, when the subject must read as part of a one-hue scene
    node .workbench/skills/creative-mode/scripts/image-tools.mjs grade <dir>/can-cut.png --out <dir>/can-duo.png --duotone "#0b1020,#9fb4ff" --duotone-strength 0.8
    # rim: a light in the accent hue along the edge that faces the light, when the plate has a light source or an accent glow (the angle is where the light comes from, clockwise from up)
    node .workbench/skills/creative-mode/scripts/image-tools.mjs grade <dir>/can-cut.png --out <dir>/can-rim.png --rim "#6c4dff" --rim-width 8 --rim-softness 6 --rim-angle 315
    # motion blur: a horizontal smear, stronger away from the subject's center, when the idea is speed
    node .workbench/skills/creative-mode/scripts/image-tools.mjs grade <dir>/car-cut.png --out <dir>/car-fast.png --motion-blur 36 --motion-angle 0 --motion-falloff 0.7
    # all three in one pass (tint, then rim, then blur), when the hero needs the full unification
    node .workbench/skills/creative-mode/scripts/image-tools.mjs grade <dir>/car-cut.png --out <dir>/car-hero.webp --tint "#1a3a6b" --tint-strength 0.3 --rim "#6c4dff" --motion-blur 24 --motion-falloff 0.6

The rim needs a cut-out with alpha, and the canvas does not grow: a blur near the canvas edge is clipped, so pad the cut-out first when the subject touches the edge. The rim and the tint are judged on the plate they will sit on, not on white. Inspect a 100% crop of the edge for a halo or a dark fringe before shipping.

- **Order as motion.** The same stages are the hero entrance of a modern still page, with no scroll film: the plate is there at first paint, the subject arrives, the reading group follows, the accent lights last (`motion.md`, Hero motion language).
- **Color.** The plate is usually a `field` ground with neutral ink and one accent from another hue (`cinematic-layer.md`, Color); contrast holds over the busiest part of the plate.
- **Phone.** Make the phone plate and the subject's crop as their own images (4:5 or 9:16), and keep the subject across the structure on the phone too (`responsive-art-direction.md`).
- **People** (must). A person in a generated image is fictional. A real person's likeness is never generated, and the prompt never names one (`rules/global/agent-tool-safety.md`). When the client has its own photos of its people or products, those replace the generated ones.

## Counting what Ferdi has to do

The asset plan (`skills/design-direction/SKILL.md`, step 6) counts only the assets the tools cannot make. A direction that needs more than about five assets from Ferdi still asks him first.

## Common mistakes

- Asking Ferdi for an image the local tools could make.
- Running the cloud without his OK for that batch, or with the key written in a file.
- A FreeCAD export without tessellation (an empty GLB), or an uncompressed 4 MB model on the page.
- A FreeCAD export on the page without `dress.py`: no materials, and the wavy highlights of its tessellation.
- A model shipped without anyone looking at its contact sheet (`glb-inspected`).
- Replacing the model's materials with one flat color, or lighting metal without an environment.
- Glass in an EEVEE loop; it needs `ENGINE=cycles`.
- A model that turns 360 degrees on its own, with no control or purpose.
- Reaching for 3D when a photo or a generated image, cut out and layered, shows the product better.
- A generated image without its provenance file, or with a prompt that names the client.
- Forcing an organic subject into CAD.
