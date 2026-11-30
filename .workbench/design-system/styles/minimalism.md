---
name: minimalism
type: recipe
scope: global
version: 0.3.0
status: draft
description: Minimalism visual style (flat surfaces, hairline borders, generous space, one accent from the palette, Geist) for admin apps and content sites; the safest default and the most open to visual treatments.
depends_on: []
stacks: []
verification: "npm run check:styles passes for minimalism light and dark; ui-react previews checked in the preview harness"
treatments: [ambient-glow, gradient, grain, drop-shadow, outline]
font: geist
---

# Minimalism

Content first. Hierarchy comes from typography, spacing, and one accent color, not from decoration. It is the default recommendation for admin dashboards, internal tools, and any product used for hours a day.

Activate: `<html data-style="minimalism">`. Tokens: `design-system/styles/minimalism.css`.

## Visual identity

| Element | Rule |
| --- | --- |
| Color | Off-white page, white surfaces, near-black text. Neutral surfaces (no hue). Brand colors come from the project palette (`design-system/palettes/`, `data-palette` or the project's own `--brand*` values), never from this recipe; the default is black and white. Status colors only for status. |
| Typography | Geist Sans (`font: geist`). Weight and size create hierarchy (600 for titles, 400 for body); avoid more than 3 sizes per screen. |
| Shape | Small radius (`--radius: 0.375rem`); buttons and inputs share the same radius. |
| Surface | Flat: white card + 1 px hairline border, no shadow. Only dialogs and menus get a soft shadow. |
| Space | Generous: 24 px between blocks, 16 px inside cards; whitespace separates more than lines do. |

## Core components

| Component | How it looks |
| --- | --- |
| Button | Solid primary (palette color); secondary is a light gray fill; outline is a 1 px gray border; no shadow. |
| Input | White, 1 px border at 3:1 contrast (`--control-border`), focus ring in the accent. |
| Card | White, hairline border, no shadow; title + content, no colored header bars. |
| Table | Hairline row separators, no zebra stripes, sticky header on long lists. |
| Icon badge | Flat, the component radius, tinted background (`soft`) or a 1 px ring (`outline`); no shadow. The `shape` prop still fixes `rounded` or `circle`. |
| Sidebar | A step darker than the page, active item with a light gray fill. |
| Drawer / dialog | White panel with a soft shadow; the only elevated surfaces. |

## Do and avoid

- Do: one primary action per screen; keep icons outlined (lucide) and 16–20 px.
- Do: align everything to a 4 px grid; let empty space separate groups.
- Avoid: more than one accent color, colored backgrounds behind text blocks, heavy shadows (use the `drop-shadow` treatment instead, deliberately).
- Avoid: gray text below 4.5:1 for "subtle" labels; `muted-foreground` is already the lightest allowed.

## Visual treatments

All five are allowed because minimalism has no effect in its identity to protect:

| Treatment | Good for |
| --- | --- |
| `gradient` | Landing hero and auth pages |
| `ambient-glow` | Marketing pages |
| `grain` | Editorial and education sites |
| `drop-shadow` | Dashboards with many cards |
| `outline` | Sharp, print-like look; high-contrast needs |

Use at most two at once; `gradient` + `ambient-glow` together only on marketing pages.

## Accessibility

- Every text pair meets 4.5:1 in light and dark (checked by `npm run check:styles`). Control borders and the focus ring meet 3:1 (WCAG 1.4.11).
- Flat surfaces rely on borders. Never remove the card border without the `drop-shadow` treatment, or cards dissolve into the page.

## Responsive and performance

- Cheapest style: no blur, no shadow layers. Works on low-end phones.
- On mobile, reduce block spacing to 16 px, keep tap targets at 40 px.
