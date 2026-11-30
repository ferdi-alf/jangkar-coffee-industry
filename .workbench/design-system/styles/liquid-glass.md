---
name: liquid-glass
type: recipe
scope: global
version: 0.10.0
status: draft
description: Liquid glass visual style (clear lens material with a tonal sheen, an inner edge, a rim lit on one side and shaded on the other, layered shadow, and optional refraction; on light pages a dimmed page, white bevel, and gray hairline keep it visible; the glass class works in any style; Geist) for modern consumer and product marketing pages; ambient glow and gradient are optional treatments.
depends_on: []
stacks: []
verification: "npm run check:styles passes for liquid-glass light and dark with near-clear surfaces composited over both page tints; ui-react glass tests pass"
treatments: [ambient-glow, gradient]
font: geist
---

# Liquid glass

A clear, lens-like material: content behind it stays visible and vivid. A thin rim catches light and turns with the pointer, the edges bend what is behind them, and the element leans toward the pointer like a drop of liquid. Compared with glassmorphism it is clearer (6 px blur instead of frosted), barely tinted, and rounder. It suits modern consumer apps and product marketing.

Activate: `<html data-style="liquid-glass">`. Tokens: `design-system/styles/liquid-glass.css`. Behavior: `@workbench/ui-react/glass`.

Technique source: [rdev/liquid-glass-react](https://github.com/rdev/liquid-glass-react) (MIT). The workbench reimplements the pattern with style tokens; it does not copy the library.

## Visual identity (always on, CSS only)

One material for light and dark: the tokens in `design-system/styles/base.css` (`--glass-*`) keep the same shape and change only their values. It must stay recognizable on a flat page; blur and refraction only add to it (ADR-0025).

| Part | Light | Dark |
| --- | --- | --- |
| Fill (`--glass-fill`) | White at 40%, whiter than the dimmed page | White at 7% over a near-black page |
| Sheen (`--glass-sheen`) | Along `--glass-angle`: white at the lit corner, clear in the middle, slightly gray at the far corner | Faint white at the lit corner fading to clear |
| Edge (`--glass-edge`) | A 2 px white bevel all around, a brighter top line, a soft dark line at the bottom, a faint inner hairline, an inner glow | A white top line at 22%, a dark bottom line, a faint hairline, an inner glow |
| Rim (`::before`, `::after`, 1.5 px ring) | Lit corner white, far corner shaded dark (28%) | Lit corner white at 55%, far corner white at 10% |
| Shadow (`--glass-shadow`) | A gray hairline just outside, a close shadow, a soft long shadow | One soft shadow |
| Refraction | Optional: `<LiquidGlassSurface>` bends real content behind it (Chromium) | Same |

The rim angle follows the pointer on `LiquidGlassSurface` (`--glass-angle`, 135° at rest).

### Light pages

White glass on a white page disappears, so light mode follows Apple's glass on white:
- **Dim the page one step.** Liquid-glass pages are `oklch(0.935 0 0)`, so the whiter glass stands out. Do not put liquid glass straight on pure white.
- **Bevel and hairline.** A white bevel along the edge and a gray hairline just outside it draw the silhouette.
- **A far side that turns gray.** The sheen ends slightly gray, and the far rim is dark.
- **A close shadow** under the element.

When `.glass` must sit on pure white (a white app with a glass header), the bevel, hairline, and close shadow still carry it.

### Blur

`blur(16px) saturate(170%)` (`--glass-backdrop`). Blur only shows when something is behind the glass. On a flat page, cards read through their rim and bevel; the blur shows on glass that floats over content that moves: a sticky header or tab bar, a sidebar over a scrolling page, a toolbar, a popover, a dialog. Mark such chrome with `data-chrome` (it becomes glass in this style) or give it the `glass` class.

### Glass on glass

A glass layer inside another (a tab group inside a card, a menu inside a panel) gets about half the light and almost no shadow (`--glass-nested-*`), so the light does not stack into a thick white band. The outer layer carries the material. Avoid more than two levels.

### Fields

Inputs and selects have no border: a translucent fill (50% light, 6% dark) and a soft inset (light top line, darker bottom line) mark them (ADR-0024). Focus is not a ring: a 1 px neutral edge appears along the glass (`--glass-focus-line`). Checkboxes, radios, and switches keep a thin edge (`--glass-control-edge`) so they show while unchecked.

| Element | Rule |
| --- | --- |
| Page | Flat. Light `oklch(0.935 0 0)` (dimmed), dark `oklch(0.16 0 0)`. No color blobs. |
| Color | Neutral surfaces. Brand colors come from the project palette (`design-system/palettes/`), never from this recipe; the default is black and white. |
| Shape | Pills for controls and buttons (`999px`), `--radius: 1.75rem` for cards. |
| Typography | Geist Sans (`font: geist`). |

## Where to use it

The `glass` class works in every style, so the AI chooses per project:

- **Functional chrome** (Apple's main use): floating navigation, sidebar, header, toolbar, tab bar, search and filter bar, popovers, menus, dialogs.
- **Content cards** when the product's look calls for it; in `data-style="liquid-glass"` every surface already uses the material.
- **Mixed:** a minimalism or soft-bento app with a glass header or floating toolbar.
- **Controls over a scene, in any base recipe** (taste profile S-38, Ferdi 2026-11-14): on a landing page whose hero or journey stage is a scene (`references/frontend/cinematic-layer.md`, Glass and material), the navigation, the secondary button, and the chips over it get the `glass` class, lit at the top left and shaded at the bottom right (`--glass-angle` 135 degrees). A project on `glassmorphism` or `minimalism` still uses it there. `<LiquidGlassSurface>` is for one or two of them at most. A backdrop blur with a hairline is the alternative when the direction asks for less material. The main action stays a solid pill in the brand color.

Keep the hierarchy readable: the content layer, floating controls, and temporary overlays should be distinguishable. Do not stack glass on glass more than once.

## Verification on flat backgrounds

The catalog preview `glass` (Material on flat backgrounds) shows the material on black, charcoal, gray, and white in the current mode. For each: the silhouette is recognizable at once, the lit corner differs from the far corner, the center stays clear, the text is readable, and it still works without blur. If it disappears on a light page, dim the page and strengthen the bevel and hairline before raising the blur. If it looks plastic or metallic, lower the sheen and shadow.

## Behavior (optional, `@workbench/ui-react/glass`)

| Piece | What it does | Browser |
| --- | --- | --- |
| `<LiquidGlassSurface>` | Surface with all of the below. Use it for a few prominent elements (hero card, floating toolbar, player). | all |
| `useLiquidGlass(ref)` | Elastic: inside a 200 px zone the element translates `(pointer − center) × elasticity × 0.1`, stretches along the pointer direction (never below 0.8), presses to `scale(0.96)`, and sets `--glass-angle` so the rim follows. Off with `prefers-reduced-motion`. | all |
| `<LiquidGlassFilter>` | SVG refraction: a displacement map (neutral center, bent edges) through `feDisplacementMap` per channel at −70 / −77 / −84 for chromatic aberration, blended back with `screen`. | Chromium only; Safari and Firefox keep the CSS glass |

Each elastic surface listens to the pointer. Keep it to one or two per screen; ordinary cards use the CSS-only `.surface`.

## Core components

| Component | How it looks |
| --- | --- |
| Button | Pill; primary solid (palette color) with an inner highlight; secondary pale glass; one tinted glass variant for the single action of a glass bar (Tinted glass, below). |
| Input | Borderless pill: 50% white (6% in dark) with a soft inset; a thin neutral edge on focus. |
| Card | Glass panel with the rim; generous padding (24 px). |
| Table | One glass container. For dense data, raise its opacity (project token) or use a solid surface; clear glass behind small text tires the eyes. |
| Icon badge | Round piece of the same glass with the nested treatment (lighter rim, close shadow); `muted` and `outline` use `--glass-fill`. The `shape` prop still fixes `rounded` or `circle`. |
| Sidebar | The same material as cards (`--glass-fill`). |
| Drawer / dialog | Denser glass (`--popover`, 75% light, 72% dark) so long content stays readable. |

## Tinted glass, control bar, and floating action

From the iOS references (`reference-images/liquid-glass/`, 3x screenshots; contoh sizes in pt, read pt as px on the web). The snippets sit on top of `.glass` and only override tokens that exist (`--glass-fill`, `--glass-rim-light`, `--glass-shadow`); colors come from the project palette. They are defaults, not musts.

### Tinted glass

Glass tinted by one color: a fill of the tint, a lighter rim, a lighter label. The tint is `--primary` for the single main action of a bar, or a meaning for a control over media: `--destructive` for delete, plain glass for pause, `--success` for send or confirm. A tint with no meaning is decoration and is not used (`rules/global/writing-and-visual-style.md`, visual 4). Two tinted actions in one bar are not used either.

```css
.glass-tint {
  --tint: var(--primary);
  --glass-fill: color-mix(in oklch, var(--tint) 88%, transparent);
  --glass-rim-light: color-mix(in oklch, var(--tint) 45%, white);
  color: color-mix(in oklch, var(--tint) 12%, white);
}
.glass-tint-soft { /* pale glass with a strong icon: a delete over light media */
  --glass-fill: color-mix(in oklch, var(--tint) 12%, oklch(0.99 0 0 / 0.9));
  color: var(--tint);
}
.glass-tint[data-meaning="delete"], .glass-tint-soft[data-meaning="delete"] { --tint: var(--destructive); }
.glass-tint[data-meaning="confirm"] { --tint: var(--success); }
```

- The solid pill is 44 pt tall (the height of the round controls beside it), its width the label plus 24 pt on each side, the label semibold. The reference sets a pale cyan label on a mid blue, about 2.5:1; text passes 4.5:1 (3:1 for a bold label of 14 pt or more), so keep the label near white and deepen the tint (lightness 0.55 or below) until the check passes.
- Over a photo or video: three round controls of 40 pt, 16 pt from the edges, the middle one centered, the destructive one at one end and the confirm at the other. Put a darkening layer under the strip, `linear-gradient(to top, oklch(0 0 0 / 0.45), transparent)` about 1.5 times the control height, so light icons keep their contrast on any frame; the soft tint on a light photo needs none.

### Control bar

| Part | Spec |
| --- | --- |
| Bar | About 60 pt tall (44 pt controls, 8 pt above and below), side inset 16 pt. A strip one step darker than the controls (`--popover`; in dark the controls are the lighter ones), or on a light page a near-white strip with white controls and a soft shadow |
| Controls | Equal circles of 44 pt, the minimum target, 12 pt between neighbors, line icons of 20 to 22 pt at stroke 2, the `glass` material with the rim lit on the upper edge. A pill action beside them has the same height |
| Title | 17 pt semibold, centered on the bar, with an ellipsis before it touches a control. Left-aligned 12 pt after the back button when the trailing end holds a pill action |
| Order | Back (leading), title, secondary circles, at most one tinted pill (trailing) |

```css
.glass-bar { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px;
  min-block-size: 60px; padding: 8px 16px; background: var(--popover); }
.glass-bar__end { display: flex; justify-content: flex-end; gap: 12px; }
.glass-bar .glass-control { inline-size: 44px; block-size: 44px; border-radius: 999px; display: grid; place-items: center; }
```

### Floating glass action

| Part | Spec |
| --- | --- |
| Circle | 46 pt (44 to 48), milky: `--glass-fill` at about 0.88 white in light (a near-black step at 0.8 in dark), with the backdrop blur and the usual rim |
| Shadow | Wide and soft, no hard edge: `--glass-shadow: 0 10px 32px -6px oklch(0 0 0 / 0.16), 0 2px 6px oklch(0 0 0 / 0.06)` in light |
| Mark | In color, about 60% of the circle, the only color of the control; a gradient inside one hue family is allowed in the mark (a logo, an icon), never in text |
| Position | Trailing corner: `inset-inline-end: 16px; inset-block-end: calc(16px + env(safe-area-inset-bottom))`, 12 px above a tab bar when there is one. It has its own layer above content and below sheets and dialogs, one per screen, hidden while the keyboard or a sheet is open, named with `aria-label` |
| Last row | The scrolling content ends with `padding-block-end: calc(78px + env(safe-area-inset-bottom))` (the action, its margin, and 16 pt), so the last row is never covered (`references/frontend/polish-pass.md`, operation 12 places it) |

## Do and avoid

- Do: let real content (photos, product shots) sit behind the glass where you can; the refraction shows there. On a flat page the layers still carry the material.
- Avoid: a uniform white outline on all sides, neon glow, colorful blobs, a permanently moving shine, and thick glossy edges.
- Do: keep text short on clear glass (labels, headlines, controls); long reading belongs on popover-level or solid surfaces.
- Avoid: grain (it fights the clean refraction), outline, and drop-shadow (they replace the rim); not offered.
- Avoid: stacking clear glass on clear glass; at most one clear layer above the page.
- Avoid: refraction on large text blocks. The displacement bends text behind the edge, not the text on the surface, but busy backgrounds become hard to read.

## Visual treatments

| Treatment | Effect here |
| --- | --- |
| `ambient-glow` | Brand-colored light the glass can refract; the hero look |
| `gradient` | A wash of the brand color behind the glass (one hue) |

## Accessibility

- The checker composites every surface over the page base and both page tints. All text passes 4.5:1, in light and dark.
- `prefers-reduced-transparency: reduce` and browsers without `backdrop-filter` get solid surfaces.
- `prefers-reduced-motion: reduce` turns off the elastic effect; the rim stays at 135°.
- Do not put body text over photos without raising the surface opacity. The checker cannot see your images.

## Responsive and performance

- The light blur (6 px) is cheaper than frosted glass, but saturation filters and SVG displacement still cost GPU time. Keep glass to chrome (header, tab bar, cards), not to every list row.
- On touch devices the elastic effect only reacts while a finger is down; nothing breaks without it.
