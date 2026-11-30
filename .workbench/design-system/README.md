# design-system

Layers so the visual style can change without touching component logic. Taxonomy (ADR-0019): **visual style** (the identity), **layout pattern** (how content is arranged), **visual treatment** (optional effects a style allows). Colors are a separate layer, the **brand palette** (ADR-0023): every style uses the same colors.

- `tokens/`: the token contract (`contract.md`, `contract.json`).
- `styles/`: one visual recipe per style, frontmatter `type: recipe` with `font: geist | roboto`. Styles define surfaces, shape, shadow, blur, and font; never brand colors.
- `palettes/`: brand palettes (`data-palette="neutral|blue|green|orange|violet|red"`) and how a project sets its own colors.
- `layouts/`: layout patterns (sidebar, top navigation, split screen, bento).
- `treatments/`: visual treatments a recipe may allow on top of its identity (ambient glow, gradient, grain, drop shadow, outline). Effects that define a style (blur in glass, soft shadows in clay) are part of the style, not treatments.
- `compatibility.md`: which treatments each style allows, and style combinations that clash.

Entry point: `styles/index.css` (default style, six recipes, palettes, treatments). `npm run check:styles` checks every style with every palette, in light and dark.

## Defaults

| Decision | Default when the project names none |
| --- | --- |
| Colors | `neutral` palette: black on light, white on dark |
| Font | Geist Sans (minimalism, glassmorphism, liquid-glass, soft-bento) or Roboto (claymorphism, neumorphism), from the recipe's `font` |
| Motion | `--ease-out-soft` for entrances, `--ease-ui` for quick UI changes (`references/frontend/motion.md`) |
| Scrollbars | Thin (4 px thumb, no track) everywhere, from `styles/base.css` |

## Fonts

The design system names the fonts; the app loads them and exposes two CSS variables:

```tsx
// Next.js (app/layout.tsx)
import { Geist, Roboto } from 'next/font/google';
const geist = Geist({ subsets: ['latin'], variable: '--font-geist-sans' });
const roboto = Roboto({ subsets: ['latin'], weight: ['400', '500', '700'], variable: '--font-roboto' });
// <html className={`${geist.variable} ${roboto.variable}`}>
```

Vite (starter A): `@fontsource-variable/geist` and `@fontsource-variable/roboto`, imported once in the entry file. A project that picks its own font sets `--font-sans` on the root.

Flag emoji: `styles/base.css` declares the Twemoji flag font (`fonts/`, CC BY 4.0, attribution in `fonts/README.md`) for the `flag-emoji` class, so flags show on Windows too.
