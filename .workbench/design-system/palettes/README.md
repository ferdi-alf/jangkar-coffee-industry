# Palettes

Brand colors are a project decision (ADR-0023), not part of a visual style. Every recipe reads the same tokens, so any palette works with any style.

| Token | Use |
| --- | --- |
| `--brand` (+ `-foreground`) | Main action, links, focus ring, active navigation. `--primary`, `--ring`, and `--sidebar-primary` follow it. |
| `--brand-secondary` (+ `-foreground`) | Second data series, secondary highlights. Tailwind: `bg-brand-secondary`. |
| `--brand-accent` (+ `-foreground`) | Additional color: tags, a third series. Tailwind: `bg-brand-accent`. |

## Presets

`palettes.css`: `neutral` (default, black and white), `blue`, `green`, `orange`, `violet`, `red`. Activate on the root or any wrapper:

```html
<html data-style="soft-bento" data-palette="green">
```

## A project's own colors

Set the same variables in the project's CSS (light under `:root`, dark under `.dark`) instead of a preset:

```css
:root {
    --brand: oklch(0.5 0.15 160);
    --brand-foreground: oklch(0.99 0 0);
}
.dark {
    --brand: oklch(0.76 0.13 160);
    --brand-foreground: oklch(0.18 0 0);
}
```

Rules: oklch only; foregrounds 4.5:1 on their color; `--brand` 4.5:1 on the page (it is used for links); `--brand-secondary` and `--brand-accent` 3:1 on the page. Add the project's palette to `palettes.css` in the project to have `npm run check:styles` measure it, or check it in the catalog's manual color mode, which warns below 4.5:1.

## Two color strategies

The presets set the brand colors only; the ground, the surfaces, and the text stay on the neutral tokens of the recipe. A direction declares one of two strategies for the ground (taste profile S-33, ADR-0051, ADR-0055; `references/frontend/cinematic-layer.md`, Color):

| Strategy | Ground | Ink | Hue |
| --- | --- | --- | --- |
| `neutral` (default) | Near-neutral, with a hint of the hue at most | White or neutral (OKLCH chroma at most about 0.03) | In light, atmosphere, material, media, and the main action |
| `field` | A saturated or photographic color field, set by the project on the ground token of the section or the page, marked `data-ground="field"` (measured from 0.36.0) | White or neutral, the same limit | One accent from another hue for the action and the rim light; `--brand-accent` is the natural home for it |

Ink stays neutral in both. What neither allows: tinted text, and a ground tinted halfway that is neither neutral nor a field. A dark page whose ground, cards, and text are all tinted with the brand hue is the forced dark theme Ferdi rejected in RP4. On a field, text keeps 4.5:1 and the main action 3:1 against what is behind it.

## Writing rule

An atmosphere may blend palette hues that sit together; a UI element never mixes hues (`rules/global/writing-and-visual-style.md`, visual 1). A palette gives three colors for data and emphasis; the colors Ferdi or the client gives come first.
