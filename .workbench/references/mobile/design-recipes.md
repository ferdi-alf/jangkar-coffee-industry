---
name: mobile-design-recipes
type: reference
scope: global
version: 0.2.1
status: draft
description: Using the workbench visual recipes and palettes in mobile apps - tokens exported from the CSS recipes (scripts/export-tokens.mjs), how each recipe's identity translates to native rendering, mobile conventions (touch targets, bottom navigation, sheets, safe areas), and the same color rules as the web.
depends_on: [writing-and-visual-style, visual-composition]
stacks: []
verification: "A Flutter or React Native screen built with the exported tokens uses only token colors, keeps the recipe's identity (blur for glass, layered shadows for clay), and passes the same contrast pairs as the web"
---

# Design recipes on mobile

A recipe is a design choice, not a web technology. A project's mobile app uses the same recipe, treatments, and palette as its web app, so both read as one product (Ferdi, Phase 18).

## Tokens

`scripts/export-tokens.mjs` reads the recipe CSS and the palette, resolves every token in the contract (`design-system/tokens/contract.json`) for light and dark, converts oklch to sRGB, and writes a file the app imports:

```
node <workbench-root>/scripts/export-tokens.mjs --style minimalism --palette neutral --format dart --out apps/mobile/lib/config/tokens.dart
node <workbench-root>/scripts/export-tokens.mjs --style minimalism --palette neutral --format ts --out apps/mobile/src/config/tokens.ts
```

`--format dart` writes `AppTokens` for Flutter (starter D); `--format ts` writes typed `tokens.light` and `tokens.dark` for React Native (starter E).

- `scaffold --mobile` runs it once; run it again after the style or palette changes at stage 5. Never edit the generated file by hand.
- A project with its own colors (no preset) keeps them in one CSS file with the palette selectors (`[data-palette="brand"]` and its dark variant, the same shape as `design-system/palettes/palettes.css`); the web app imports that file and the export reads it with `--css <file> --palette brand`, so web and mobile share one source.
- The contrast pairs checked by `npm run check:styles` hold for the exported values, because they are the same colors.

## Recipe identity on mobile

| Recipe | Identity | Native rendering |
| --- | --- | --- |
| minimalism | Flat surfaces, hairline borders, one accent | Plain containers, 1 px borders from `border`, no shadows except the raised surfaces |
| soft-bento | Tonal layers (page, panel, card) | Background, `muted`, and `card` colors as three planes; soft drop shadow allowed |
| glassmorphism | Frosted translucent surfaces | Backdrop blur behind translucent `card` or `surface` (Flutter `BackdropFilter`, React Native `expo-blur` `BlurView`); keep it to bars, sheets, and a few cards, blur is costly on low-end phones |
| liquid-glass | Glass with specular rim and edge | Blur plus a top inner highlight and a thin dark rim; limit to the main bar or hero |
| claymorphism | Puffy surfaces from inner and outer soft shadows | Two layered shadows plus a lighter top gradient; larger radius. Flutter has no inset `BoxShadow`, so the inner layers are painted; React Native `boxShadow` renders inset layers directly |
| neumorphism | Surfaces extruded from the page with light and dark shadows | Same color as the page with paired light and dark shadows; never on translucent surfaces |

Treatments follow `design-system/compatibility.md` exactly as on the web.

## Mobile conventions

- Touch targets at least 48 x 48 dp; spacing grows on mobile, it never shrinks below the web.
- Navigation: a bottom bar with three to five destinations; more goes into a profile or "more" screen. Each tab keeps its stack (`mobile-navigation`).
- Sheets for viewing and quick choices; full screens for long forms (the same split as ui-react: BottomSheet is for viewing, forms use a full page).
- Safe areas and the keyboard are respected on every screen.
- Platform feel: Android and iOS back gestures, pull to refresh, haptics only for meaningful confirmations.
- Visual patterns of whole screens (the personal home, the detail screen, the floating pill navigation, image masks) with sizes in dp: `references/patterns/mobile-patterns.md`; the conventions above win where they differ.

## Colors

The strict color rule applies unchanged (`rules/global/writing-and-visual-style.md`, Visual 4): one primary for icons and accents, semantic colors only with meaning, the named project colors as the only hues. Splash screens and app icons use the palette too.

Composition work for signature screens (onboarding, home) follows `skills/design-composition/SKILL.md`, with phone and tablet as the breakpoints instead of 360, 768, and 1440 px.
