---
name: visual-assets
type: reference
scope: global
version: 0.6.0
status: draft
description: Deciding how each visual asset is made - code (SVG, CSS, canvas), an AI-generated image, a licensed public asset, or a hybrid - plus icon sets, formats, quality first and the loading strategy of each asset, accessibility, and the asset request the AI writes for Ferdi instead of a silent placeholder.
depends_on: [visual-composition, external-resources, agent-tool-safety, asset-request]
stacks: []
verification: "Every image slot in a built section is either code-generated, a licensed asset recorded with its source, or listed in docs/asset-requests/ with a visible marked slot; no unmarked placeholder or random stock image ships"
---

# Visual assets

The composition decides which visual elements a section needs. This reference decides how each one is produced.

## Decision

| Need | Make it with | Why |
| --- | --- | --- |
| Lines, beams, circuits, orbits, grids, dots, waves, geometric shapes | Code: SVG, CSS gradients and masks, canvas | Exact control, themeable with tokens, tiny, animatable, crisp at any size |
| UI icons (actions, navigation, status) | The project's icon set (ui-react uses Lucide) or `IconBadge` | Consistent stroke and size; already accessible |
| Simple illustrative icons (feature list, service shortcuts with flat shapes) | Code: SVG built from shapes in the palette, or `IconBadge` variants | One style for the whole set, themeable |
| 3D objects, organic forms, soft-lit sculptures, rich textures, hero artwork, background polish, illustrated icon sets with volume | The local tools first (`references/frontend/asset-tools.md`: Blender for products and loops, local image generation for hero images, backgrounds, textures, and details), the cloud with Ferdi's OK, an asset request last | Code cannot reach the quality at a sane cost |
| An animated background or effect (aurora, beams, silk, particles, shaders) | A UI library component found with `ui-sources.mjs`, adapted to the hue and the ambient controller (`references/frontend/ui-resources.md`), or code | Hundreds of free, tested effects; combine them with generated assets (`asset-tools.md`, Combine) |
| Photos of real things (people, places, products of the client) | The client's own photos; otherwise a licensed public source | Real content beats generated pretend content |
| An object plus movement (a sculpture with beams entering it, an illustration with a pulsing layer) | Hybrid: a static image under a code layer | Quality from the image, meaning and motion from code |

Try code first when the shape is geometric or diagrammatic. Do not force code to imitate a soft 3D render, and do not request an image for something a 20-line SVG does better.

## Icon sets

- Every icon in one set (a service shortcut grid, a feature list) shares one style: the same grid, stroke or volume, light direction, palette, and corner treatment. Never mix sources inside one set.
- UI icons stay plain and consistent across the app. Illustrative icons are for places where the icon is the content (shortcut grids, empty states, onboarding).
- A generated set is requested as one set (one request, one shared style block), not icon by icon.

## Quality first, then loading

HD before small files (taste profile S-27). Ferdi, 2026-11-10: "jangan memaksakannya sangat kecil sehingga mengorbankan visual". The 0.34.0 test hero shipped a 1536 px background across a 1440 px screen, compressed to 24 KB, and it read as low quality (Entri 2f). Fix the quality first; the loading strategy carries the weight.

**The quality floor (must):**
- **Resolution.** A raster image is delivered at least twice the widest CSS width it is shown at (a screen at device pixel ratio 2), through `srcset` with `sizes`, or through `<picture>`; up to 3840 px for a full-bleed hero. The layout check fails media under 1.5x and warns under 2x (`media-resolution`). A video carries motion and may sit at about 1.33x: a 1920 px loop for a 1440 px band.
- **Compression.** No loss visible at 100%: no blocks, banding, halos, or smeared texture. Start around AVIF quality 60 to 75 or WebP 88 to 92, look at a 100% crop of the busiest and of the smoothest area, and lower the quality only while nothing changes. Dither or add grain to smooth gradients before encoding.
- **Source.** A generated image is made at about 1.5 to 2 megapixels and upscaled to its target (`references/frontend/asset-tools.md`, HD by default). A photo is resized down from its full size, never up.
- **One file per breakpoint through `<picture>`.** A desktop and a phone version are `<source media>` entries of one `<picture>`, never two images hidden in turn by CSS (`references/frontend/responsive-art-direction.md`).

**Size (default).** One to three MB for one asset is fine; what matters is how it loads. A model, a scene, or a video loop may weigh more when it streams or loads on demand.

| Asset | Format | Size guide | Loading |
| --- | --- | --- | --- |
| Code shapes | Inline SVG or CSS | - | Inline |
| Illustration with transparency | WebP with alpha, PNG only when WebP is not possible | What 2x needs | Lazy below the fold |
| Hero or banner artwork, often the LCP element | AVIF or WebP, explicit width and height, `srcset` up to 2x | Often 300 KB to 1 MB at the widest size | Eager, `fetchpriority="high"`, preloaded |
| Icon set (generated) | SVG when vectorized, otherwise WebP at 2x | Small | With the page |
| Photos | AVIF or WebP, responsive `srcset` | What 2x needs | Lazy below the fold |
| 3D model | GLB with Meshopt or Draco, textures in KTX2 or WebP up to 4096 px | Up to about 5 MB; `check-glb` warns over 2 MB | After the first paint or on demand, with the Blender still first |
| Video loop | WebM (VP9 or AV1) and MP4, 1920 px or more for a full-width band | What a clean picture needs, without blocking | After the first paint, its poster as the still |

**Loading strategies.** There are many ways to Rome ("BANYAK JALAN MENUJU ROMA"). Pick one per asset and write it in `docs/design/asset-manifest.md`:

| Strategy | When | How |
| --- | --- | --- |
| Preload the LCP still | The hero image or the scene's poster | `<link rel="preload" as="image">` with `imagesrcset` and `imagesizes`, or an eager image with `fetchpriority="high"`; explicit size |
| Placeholder, then HD | A large image that may arrive late | A tiny blurred version or the image's average color inline; the HD file crossfades in once decoded |
| After the first paint | Creative code, 3D, particles, video | A dynamic import; the still shows first and crossfades to the live version (`references/frontend/creative-visuals.md`, Loading) |
| When it comes into view | Sections below the fold | `loading="lazy"` for images, an IntersectionObserver with about one screen of margin for the rest |
| On interaction | A configurator, a second model, a gallery | A fetch on hover, tap, or the first scroll, with a progress state |
| When idle | The assets of the next section | `requestIdleCallback`, or a prefetch hint |
| A full preload with a loader | An experience site whose pieces must be ready together | A loader with real progress, about 3 s or less on 4G, skipped for returning visitors through the cache |
| Cache | Every file | Hashed file names and long cache headers; a CDN when the host has one |

Images have explicit dimensions, and layout shift stays 0. The LCP target stays 2.5 s on a mid-range phone on 4G (`skills/build-landing-page/references/quality-checklist.md`): reach it with the strategy, not by shrinking the art.

## Accessibility

- Meaningful images have `alt` that says what matters, not "image of".
- Decorative images and code layers are `aria-hidden` (or `alt=""`).
- Information carried by an image (an icon that is the only label) also exists as text.
- Text over an image keeps 4.5:1 (3:1 for display text) against the pixels behind its letters (`references/frontend/visual-composition.md`, Text over imagery). The layout check measures the hero (`hero-text-contrast`); check the rest by eye or with a contrast tool, because `check:styles` cannot see images.

## Sources and licenses

Plan every asset in the design direction (`skills/design-direction/SKILL.md`, asset plan) and record it in `docs/design/asset-manifest.md` (`templates/asset-manifest.md`). Sources: the client's own assets always come first. Then pick per slot with the tool table of `references/frontend/asset-tools.md` ("Which tool for which asset"): code or a UI library component for light, effects, and animated backgrounds; Blender for products, stills, and video loops; local image generation for hero images, backgrounds, textures, and details; an openly licensed photo (Unsplash, Pexels, other CC0 or CC BY) for a real place or a real kind of person the generator would only imitate; the cloud with Ferdi's OK; an image prompt for Ferdi through an asset request last. "No images needed" is a decision per place in the plan, never a default for the whole product.


- Public assets follow `rules/global/external-resources.md`: a license that allows the use (CC0, CC BY with attribution, Unsplash or Pexels license, OFL for fonts, MIT for icon sets), recorded with the source URL in the asset folder or `docs/external-services.md`.
- An asset that needs an account, a paid plan, or terms acceptance is Ferdi's step.
- Technology and brand logos (simple-icons is CC0 as a collection) still follow each brand's trademark guidelines: show them unmodified, at their proportions, to name the technology, never as if the brand endorses the project.
- Prompts and briefs sent to image tools never contain client names, branding files, personal data, or internal details (`rules/global/agent-tool-safety.md`). Describe the object, not the client.

## When an image is needed

First try to make it with the tools of `references/frontend/asset-tools.md` (local generation, FreeCAD, then the cloud with Ferdi's OK). Only what they cannot make becomes a request:

1. Write `docs/asset-requests/NN-<name>.md` from `templates/asset-request.md`, with prompts for each image tool and the exact file target. Keep the number small: every image Ferdi has to generate costs him time. Each one passes the meaning test (`references/frontend/visual-composition.md`), supporting images come from the product's own story and never from a list of what a reference shows, and a page that needs more than about five generated images asks Ferdi first (Evaluasi Real Project #2, RP2-05).
2. Build the slot now with the final dimensions and a visible marker: a tinted box in the palette with the text "aset menyusul: <name>" (or a code-built stand-in that is clearly temporary). Never ship a random stock image or an unmarked placeholder.
3. List open requests in the gate report.
4. When Ferdi adds the file at the target path, replace the slot, check size, format, contrast, and crop at 360, 768, and 1440 px, and set the request status to `terpasang`.
