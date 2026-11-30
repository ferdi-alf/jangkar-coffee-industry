---
name: creative-visuals
type: reference
scope: global
version: 0.10.2
status: draft
description: Building heavy visuals for creative mode (3D, particles, WebGL, scroll scenes) - fit first, then cost, with the approved motion stack and the skill to read per need (ADR-0053), what to offer when there is no 3D model, few supporting objects from the product's own story, performance budgets, the fallback for every motion tier, quality by device capability (the same look by a cheaper path, never a poorer page), accessibility, loading, licenses, and contoh techniques for the scenes and plays of the cinematic layer.
depends_on: [motion, visual-assets, ui-resources, external-resources, design-intelligence]
stacks: []
verification: "Every heavy visual of a creative page has a still poster, a compact version, a measured frame rate and LCP on a mid-range phone, and a recorded license"
---

# Creative visuals

Creative mode (`skills/creative-mode/SKILL.md`) allows what product UI does not: a 3D object, a particle field, a scene that follows the scroll. Each of these is expensive, so it has to carry the page's one visual idea, and it always comes with a fallback. What a landing page gets by default (scene families, layout families, section plays) is in `references/frontend/cinematic-layer.md`; this file is how to build it.

Particles are a direction's choice with a role, an anchor, motion layers, and a life cycle, and a system that stays in one place stays alive: the design vocabulary and the forms are in `references/frontend/particle-systems.md` (ADR-0056).

## Technique ladder

**Fit first, then cost** (ADR-0053). The direction's journey (`references/frontend/scroll-journey.md`) and each section's visual form (`visual-composition.md`, A visual form per section) say what the reader must feel: scrubbed continuity across chapters, depth, a physical response to the pointer, a real object that turns or assembles. Pick among the techniques that deliver that feeling, then take the cheapest of those. A cheaper technique that does not deliver it is not a saving, it is a different page.

| The form asks for | Techniques that deliver it | Skill to read |
| --- | --- | --- |
| Continuity scrubbed by scroll across sections, pins, a timeline | GSAP ScrollTrigger, `motion` `useScroll`, CSS scroll-driven animations for simple handoffs | `skills/gsap/SKILL.md` |
| A real object in 3D, a camera that moves through a scene, thousands of particles, light and depth | three.js or React Three Fiber with drei; a Blender frame sequence when the object must look photoreal and the camera path is fixed | `skills/threejs/SKILL.md` |
| A mechanism explained as a crafted object | The anatomy kit in SVG, optionally live or in 3D | `skills/anatomy/SKILL.md` |
| An illustration or diagram that builds | Lottie scrubbed by scroll, SVG with a drawn path | `scroll-journey.md`, Techniques |
| Choreography of several elements, planned before building | The page score and the motion spec | `skills/motion-design/SKILL.md` |

The libraries of this table are the approved motion stack (ADR-0053, `references/frontend/ui-resources.md`, Approved motion stack): adding one to a landing page is not a level 2 finding, and "it needs a dependency" is no reason to write the effect by hand.

The ladder stays as the order to try for a quiet page (intensity tenang, a section whose form asks for no depth or scrub) and for guided models, cheapest first:

1. CSS and SVG: gradients, masks, transforms, SVG paths and filters. Cheap and themeable with tokens.
2. Pre-rendered motion: a short muted video loop (Blender `loop.py` renders abstract loops in the palette hue, `references/frontend/asset-tools.md`), a frame sequence (Blender `sequence` mode), Lottie, or Rive, for an illustration that moves the same way every time.
3. Canvas 2D: particles, a few hundred moving points, simple generative shapes.
4. A glTF viewer component (Google `<model-viewer>`, Apache-2.0): one product model with camera orbit, exposure, and texture swaps, without writing a WebGL scene.
5. WebGL: three.js or React Three Fiber, or a smaller wrapper, for real 3D, thousands of particles, shaders, light, and depth.

When the form asks for real 3D, go straight to step 5; it is not a last resort. The defects are real wherever the technique sits: a WebGL scene that only rotates a logo (use step 1 or 2), a scene without a still poster, and a canvas as the LCP element.

## When there is no 3D model

A 3D object is only as good as its model, and a usable model often costs money or a subscription. A product of a known kind (a can, a bottle, a jar, a cup, a phone, a tablet, a card, a box) is made by the agent in Blender with its real details, materials, and label; a form with exact dimensions (an arch, a pedestal, an enclosure) in FreeCAD, then dressed in Blender (`references/frontend/asset-tools.md`). For anything else, before asking Ferdi to buy or generate one, offer these steps, cheapest first, each with a line on how it looks:

1. **Particles from the product photo.** Sample points from the alpha mask of a cut-out photo and draw them with canvas 2D, or as WebGL points above a few thousand. The points can gather into the product's silhouette and scatter again (the Auralis patterns in `references/patterns/visual-patterns.md`). One clean cut-out image is enough; no model.
2. **2.5D.** The cut-out photo as a layer with a soft shadow and a slight tilt or parallax toward the pointer, with two or three layers at most. The local cut-out and depth map make it from any image (`references/frontend/asset-tools.md`, Image tools); see "2.5D from one image" below.
3. **Turntable.** A sequence of 24 to 36 frames, or a short muted video loop, of the product turning, from a photo shoot, an image generator, or Blender (a still per `AZIMUTH` step), scrubbed by the pointer or the scroll.
4. **Open image-to-3D models**, run by Ferdi in a hosted demo or locally: TRELLIS (MIT license), or another model after its license is checked (some community licenses exclude regions or uses). Uploading a client's image to an outside service needs Ferdi's permission. Expect cleanup: generated meshes often lack normals and clean textures.
5. **A commissioned or licensed model**, with its license recorded in `docs/design/asset-manifest.md`.

Every step keeps the still and compact tiers. Say plainly which step costs money or needs an outside upload before suggesting it (Evaluasi Real Project #2, RP2-02).

## Supporting objects

Objects around the main subject (ingredients, props, particles) give depth only when they belong to the product's own story. Keep at most two kinds, and few enough that the subject still owns the first screen. The supporting objects of a reference are not a shopping list: the fruit around a soda can is the soda's story, and it does not become buttons, needles, and tape around a jacket. Every generated image costs Ferdi time, so a page that needs more than about five asks him first (`references/frontend/visual-assets.md`, Evaluasi Real Project #2, RP2-05).

## Performance targets (mid-range phone, 4G)

These targets keep the page fast; they never lower the quality of what is shown (taste profile S-27, `references/frontend/visual-assets.md`, Quality first, then loading).

| Measure | Target |
| --- | --- |
| LCP | 2.5 s or less; the LCP element is a heading or the poster image, never the canvas |
| Creative code | At most about 150 KB gzip beyond the page, loaded after the first paint |
| Frame rate | 60 fps on desktop; at least 45 fps on a mid-range phone, otherwise the compact version runs |
| Device pixel ratio | Capped at 2 (1.5 on phones) for canvas and WebGL |
| Particles | Scaled by device (`navigator.hardwareConcurrency`, `deviceMemory`, viewport); a fixed count is a defect. Desktop keeps the density that makes the form read; only weak devices get fewer |
| Layout shift | 0: the canvas box has its final size from the first render |

## Fallbacks per motion tier

The tiers come from `references/frontend/motion.md`:

| Tier | Creative visual shows |
| --- | --- |
| full | The scene as designed |
| compact (the device's quality tier, Quality by capability below) | The same look by a cheaper path: baked frames instead of real-time 3D, instanced or shader particles, a lower pixel ratio; then, only if that is not enough, fewer particles, no pointer reaction, or the pre-rendered loop |
| still (reduced motion), or no WebGL | A static poster: a rendered frame of the scene or an SVG of the same idea, with the same composition |

Pause the scene when it leaves the viewport (IntersectionObserver) and when the tab is hidden. Never loop at full cost off screen.

## Quality by capability

Ferdi (2026-11-15, taste profile S-47): "Prinsipnya adalah optimasi, bukan sekadar pengurangan kualitas", and "fade bukan pengganti optimasi rendering". Before 0.36.0 the compact tier was chosen by width (below 768 px): a fast phone got the reduced scene, and a weak laptop got the full one.

**Layout follows width; rendering quality follows the device.** The phone layout still starts below 768 px (`responsive-art-direction.md`). The quality tier of a scene is chosen by what the device can do, in this order:

1. `prefers-reduced-motion: reduce` gives the still tier, and `navigator.connection.saveData` gives the lightest assets; both are the reader's own choice and come first (must).
2. The device's hints: `navigator.deviceMemory` and `navigator.hardwareConcurrency` (defaults: 4 GB or less, or 4 cores or fewer, start at compact). Some browsers do not expose them; treat a missing value as unknown, not as weak.
3. A measured frame time. Watch the real frames for the first seconds of the scene. Step down one tier when they stay over budget (`Performance targets`, above: under about 45 fps on a phone, under 60 on desktop) for about 2 s, and never step back up during the visit, so the scene does not flicker between tiers.

The hook `useQualityTier` of `@workbench/ui-react/motion` (from 0.36.0) returns `{ tier, reason, saveData }` from these signals in this order, measures the frames for the first 8 s (about 45 fps on a phone layout, about 55 on desktop, which leaves room for vsync jitter under 60), steps down once to `compact` at most, and returns `still` on a server render without reading `navigator`, so the poster renders first. The framework-free parts are `qualityTier(signals)` and `watchFrameBudget(options)`.

**Same look, cheaper path.** A lower tier swaps the technique and keeps the picture. Try the swaps in this order before removing anything:

| Expensive path | Same look, cheaper |
| --- | --- |
| Real-time 3D of a fixed camera path | A baked frame sequence or a video from Blender (`scroll-journey.md`, A frame sequence on a canvas) |
| CPU particles moved one by one in JavaScript | Instanced or shader particles: the positions move on the GPU |
| Fewer objects | A lower pixel ratio first (2 to 1.5 to 1), then fewer objects |
| Large textures and meshes | Compressed textures and meshes (KTX2, Draco or Meshopt) at the detail the display size needs |
| A scene that renders off screen | Paused off screen and in hidden tabs |
| Several animation loops | One frame loop for the page |
| Layers that are hidden or covered | No work for them: skip their render, unmount their canvas |

A fade is a transition, not an optimization: fading a heavy scene in or out leaves its cost the same while it runs. "Banyak jalan menuju Roma": the tier changes the road, never the destination.

## Accessibility

- The canvas is decorative (`aria-hidden`); every word and every control lives in the DOM, never painted into the canvas.
- No flashing more than three times a second; no large fast motion near text.
- Motion that follows the pointer or the scroll never moves the text being read.
- Thin uppercase text at the edges (a common framing pattern) still meets 4.5:1 contrast on its real background.

## Loading

- Render the poster first, as the LCP element with an explicit size; preload only the poster.
- Load the creative code with a dynamic import after the first paint or when the section comes near the viewport.
- Keep models and textures compressed for transfer (glTF with Draco or Meshopt, KTX2 or WebP textures), never reduced below the detail their display size needs (`references/frontend/visual-assets.md`, Quality first, then loading).

**An HD scene:** `antialias: true` or an SMAA pass; the pixel ratio at its cap (2 on desktop, 1.5 on phones), never lower on desktop; shadow maps of 2048 px for the hero subject; texture anisotropy at the renderer's maximum; an HDRI of 2K or more for reflections; the same tone mapping as the still. Check the canvas at 100% on a 2x screen, like an image.

## Libraries and licenses

Pick in the order of `references/frontend/ui-resources.md` and record each in `docs/design/asset-manifest.md`. The approved motion stack and its checked licenses are in ADR-0053: `motion`, `lenis`, `three`, `@react-three/fiber`, `@react-three/drei`, and the dotLottie player are MIT; `gsap` is under the GSAP Standard "No Charge" License, approved for the workbench's projects (Ferdi, 2026-11-15); reread its license when the project is a visual animation builder, which the license itself forbids. For any other library (OGL, Rive, shader packs, models, HDRIs), check the license before use and record it (`rules/global/external-resources.md`). External design MCP servers such as GetLayers are optional sources: their output is a reference or a draft asset, reviewed before it enters the project.

## Techniques from the creative references

Contoh values from two template references of the workbench library (`reference-images/README.md`, not synced to projects). Tune them per project:

- **Soda:** a GetLayers template; a 3D soda can that tilts toward the pointer while fruit floats around it in parallax layers, and the page changes color when a flavor is picked.
- **Auralis:** a GetLayers template; particles that form one meaningful shape (a hand) and later flow into other shapes as the page moves on.

Techniques:

- **Pointer follow:** smooth the pointer with a lerp of about 0.05 per frame before it drives a camera or a tilt, so the object eases instead of jittering.
- **Layered parallax:** the front layer moves with the pointer (about 60 px at the edge of the screen), the back layer against it (about 30 px), the far layer less (about 15 px).
- **Pointer repulsion:** objects within about 400 px are pushed away with a force that falls off with distance, eased with a lerp of about 0.1. Cache their positions; reading layout for every object on every frame drops frames.
- **Choreographed switch:** let a fast spin with a motion blur hide a texture or model swap at its peak; morph background colors through CSS custom properties.
- **Preload before the first switch:** load every texture and model a switch needs, and warm up the shaders once, so the first change does not stutter.
- **Morphing particle states:** one particle system with a target shape per chapter, tinted per chapter, instead of one system per section.
- **Ambient sprites** (bubbles, dust): a capped pool that pauses off screen and in hidden tabs, never an interval that keeps adding elements.

The Soda prompt shows what is usually missing and must be added: a still tier, a touch tier, paused loops, reachable content on small screens, layer tokens instead of z-index numbers, at most two font families, and self-hosted assets with a recorded license.

## Building the cinematic layer

Contoh techniques for the scenes and plays of `references/frontend/cinematic-layer.md`, cheapest first. The imported skills `skills/gsap/` and `skills/threejs/` hold the library details.

- **Aurora:** two or three large radial gradients in tints of the hue, blurred once (a static `filter` on the layer, never animated), moved with `transform` only, paused off screen. Light theme: deeper tints on a pale ground at low opacity.
- **One-hue holographic sheen:** a conic gradient across lightness steps of one hue plus a white radial highlight, both moved by the pointer through CSS variables written in `requestAnimationFrame`.
- **Window cards:** one fixed scene layer behind the bento (a `position: fixed` canvas or image under the section) and cards with transparent backgrounds that frame it; `background-attachment: fixed` does not work on iOS, so the fixed layer is the reliable version. Content cards between them stay solid.
- **3D carousel on a reflective floor:** cards placed on a cylinder with `rotateY` and `translateZ` inside a `perspective` container, turned by a drag with inertia (velocity decays about 5% per frame); the reflection is a flipped copy under the cards with a `mask-image` fade. Compact: a list with `scroll-snap-type: x mandatory`.
- **Fan wheel carousel** (the Under The Radar frame; contoh, and the motion is inferred: the page says "drag to spin it endlessly or let it drift", and neither the text nor the still shows a bounce). Cards of about 17% of the frame width by 34% of its height (5:7) stand on a hidden circle whose center lies below the frame, its radius about 60% of the frame width, so the top card sits near 48% of the height and about seven cards are in view (the outer two cropped by the frame edges), a step of about 17 degrees apart, with gaps of about 1.5% of the width and no overlap. Heavy display type in two opposite corners (two or three lines at the top right, two at the bottom left over the lowest card, above the cards) and a counter such as "04 - 08" with a small logo at the top left, on a light neutral ground. Build: a wheel element centered below the frame; each card is centered on the wheel's center with `transform: rotate(calc((var(--i) - var(--pos)) * var(--step))) translateY(calc(-1 * var(--r)))`. A drag moves `--pos` by one for every card pitch of pointer travel (about 18% of the frame width); on release, inertia (velocity decays about 5% per frame) and then a settle on the nearest whole card with a critically damped spring, an overshoot of at most about 2 degrees only if the direction asks for one. Idle drift: one card per about 4 s, paused on hover, on focus, and off screen. The counter follows the rounded `--pos`; the wheel wraps. Arrow keys and previous and next buttons move it; each card is a link; the group has `aria-roledescription="carousel"`. Compact: three cards in view on a radius of about 1.5 times the frame width, or a snap list. Reduced motion: no drift and no spring; the drag stays, since the reader does it.
- **Scroll rail:** a sticky section whose inner row moves sideways with the scroll progress (CSS scroll-driven animation `animation-timeline: view()` where supported, GSAP ScrollTrigger otherwise). Compact: a swipe list.
- **Stacking blocks:** each block `position: sticky` with a growing `top`, so the next block rides over it; a soft shadow on the arriving block.
- **Colossal wordmark:** type sized in `vw`, clipped by the section's bottom edge with `overflow: hidden`, rising with `translateY` once on entry; `aria-hidden`, because the real name is in the DOM.
- **Particle form from a shape:** sample points from an SVG path or a cut-out alpha mask ("When there is no 3D model" above), ease each point toward its target with a lerp, push points away from the pointer, and scale the count with the device (the kit `skills/threejs/scripts/particle-forms.mjs` samples the points and `skills/threejs/references/particle-forms.md` builds the system).
- **Product UI in glass:** the real UI built in the DOM inside a glass panel, tilted with `rotateX` and `rotateY` toward the pointer (at most about 8 degrees), with proof cards on separate layers for parallax. The hero composition and what the window shows: `cinematic-layer.md`, Light stream, threads, and the product window. Build: a `perspective` of about 1200 px on the parent and a rest pose of `rotateY(-9deg) rotateX(3deg)` on the panel, node cards as DOM, connectors as one SVG layer; the active path draws once with `stroke-dasharray`, and the status dot pulses slowly (opacity 0.6 to 1 over about 2 s), paused off screen. Phone: untilted.
- **Light stream or threads:** 60 to 120 SVG paths that share the start and end of one cubic Bezier, each with small offsets of its control points; `stroke-width` 0.5 to 1.5 px, strokes in light steps of the hue at opacity 0.15 to 0.5, the group blurred once with a static `filter` of 0.5 to 1 px, and one blurred radial gradient at the neck. `mix-blend-mode: screen` on a dark ground, deeper tones with `multiply` on a light one. Flow: animate `stroke-dashoffset` on a few paths, never on all. Pointer bend (threads): a canvas or shader that samples each path at 24 to 48 points and displaces those near the pointer, eased with a lerp of about 0.05. Compact: about 30 paths and no bend. Still: the gradient frame.
- **Spaced wordmark:** the inset is `container-type: inline-size`; the word at about `13cqw` (four letters) with `letter-spacing: 1em` and `margin-right: -1em` to cancel the trailing space; `aria-hidden`.
- **Marker bar:** `isolation: isolate` on the word; a `::before` with `position: absolute; z-index: -1; inset: 60% -0.15em -0.1em; border-radius: 999px; background: var(--marker, var(--primary)); transform-origin: left; animation: mark-in 0.6s var(--ease-out-soft) 0.3s both` and `@keyframes mark-in { from { transform: scaleX(0) } }`; no animation under reduced motion.
- **Pointer trail** (the Dantora frame; its page says photos trail off the pointer, so every number is inferred). In a showcase section, behind its content: a pool of 8 photo nodes recycled in order, each about 12% of the frame width at 3:4, rotated within plus or minus 8 degrees. Spawn by distance, not time: one photo per 90 px of pointer travel, at most one per 80 ms. Each enters in 200 ms (opacity 0 to 1, scale 0.85 to 1, ease-out), stays about 700 ms, and leaves in 400 ms (opacity to 0, scale to 0.9, ease-in), moved with `transform` and `opacity` only. The photos are the section's own, in order; they sit under the text (`pointer-events: none`, `aria-hidden`) and pause when the section is off screen. Touch and coarse pointers: no trail, a static fan of three photos instead. Reduced motion: none.
- **Halftone portrait** (the Stackside frame; its page says the portrait "dissolves into halftone dots" and "turns beneath your pointer", so the dissolve and the turn are inferred). A grayscale portrait whose head is about 22% of the frame width, cropped by the bottom edge with the shoulders reaching about 54% of the width. The dots are in the accent hue on the neutral ground (hue lives in media), on a square lattice with a cell of about 10 to 12 px (about 1% of the frame width), the dot diameter following the darkness of the photo: none in the highlights, up to about 0.8 of the cell in the shadows. The crown dissolves: the photo gives way to dots over a band of about 15% of the portrait height, and the dots thin out at the top of the head. Build: draw the grayscale portrait to a hidden canvas, sample the luminance per cell, and draw circles of radius `cell * 0.5 * (1 - luminance) ** 0.8` on the visible canvas (about 8,000 dots, cheap on canvas 2D); for the dissolve, a per-cell threshold of noise plus height against a progress value; for the turn, a perspective tilt of the canvas of at most about 10 degrees toward the pointer, and optionally a per-dot parallax from a depth map (`asset-tools.md`, Image tools). Still: the dotted portrait. Phone: a cell of 8 px and no turn.
- **Product stage: photo fan and mockup states** (the bill-splitting pair; the geometry is in `cinematic-layer.md`, Layout structures). Fan: four photo cards as children of a centered stage, the outer two rotated about -8 and +8 degrees, the inner two about -3 and +3 behind the phone (order from the front: phone, inner, outer), each photo a duotone in the page hue (`image-tools.mjs grade`) so none competes with the product, which is real DOM with believable data. Mockup states (the pair shows two; the order and the timing are inferred): one, a pending bill, the first row paid and the ring about a quarter drawn; two, every row "Paid" and the ring closed in the accent, then the sticker (a round accent disc of about 8% of the width, tilted about -20 degrees, over the phone's top corner, holding the outcome word) and the floating cards (a notification at the top left, the outcome at the right with a check) arrive. On entry: the first card after about 600 ms, rows flipping to paid at 300 ms steps, the ring's `stroke-dashoffset` over 800 ms, the sticker popping (scale 0, 1.1, 1). Still: state two. The accent stays on the action, the ring, and the sticker.

## 2.5D from one image

Depth from an image instead of a model (`asset-tools.md`, Image tools):
- **Layers:** the background, the cut-out subject with its contact shadow, and the type between or in front of them. On pointer move or scroll, move the layers a few pixels apart (the subject more than the background), at most about 8 px on desktop; on phones use the scroll only, or nothing.
- **Depth displacement:** the image on a subdivided plane in three.js with the depth map as a displacement map (`displacementScale` small, about 2 to 4% of the plane's width), the camera turning a few degrees with the pointer. Load it after the first paint; the image itself is the still and the reduced-motion version.
- **Readability:** text over a layered image keeps its calm area or a scrim (`references/frontend/responsive-art-direction.md`).
- A depth map has seams where near and far meet (hair, leaves, thin edges): keep the displacement small and hide strong seams behind the subject's own edge.

## Template prompts

A "recreate this site exactly" prompt from a template marketplace (GetLayers and similar) is a reference, not a build order. Read it with `skills/reference-analysis/SKILL.md`, keep its techniques and values as contoh, and check the template license and every asset's license before anything is reused. Branded assets (a real product, logo, or trademark) are never reused, whatever the template license says. The creative brief and Ferdi's choice still come first.
