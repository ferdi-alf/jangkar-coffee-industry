---
name: mobile-patterns
type: reference
scope: global
version: 0.1.0
status: draft
description: Visual patterns of app screens on a phone, learned from the reference library - the personal home and the detail screen with sizes, spacing, and the share of the screen per zone, the floating pill bottom navigation with a center action, and the image forms (the organic mask, the round button that cuts the image edge, the photo that fades into the surface) - plus a pointer table to the phone patterns that other assets already carry.
depends_on: [mobile-design-recipes, mobile-navigation, visual-patterns, polish-pass]
stacks: []
verification: "A phone home or detail screen built from this file has the zones in the stated order with sizes in pt or dp, one highlight card, a bottom bar that clears the safe area and gives content its bottom padding, an image form whose text sits on a surface that holds 4.5:1, and no zone cut because the image was not at hand"
---

# Mobile patterns

Visual patterns of app screens on a phone, read from the reference library (`reference-images/README.md`, rows `IMG_4691`, the doctor appointment app, the nature travel app). The library is evidence for the workbench, never something a project agent sees (ADR-0056): everything an agent needs to build the screens is here. The sizes are contoh, measured by eye on a 393 by 852 pt screen (the common iPhone; dp are the same numbers on Android) and scaled to the real width; the reference apps vary by a few points.

Force: every pattern here is a default. A strong model may depart from it with the reason written in the spec; a guided model follows it. This file is not architecture, navigation, or platform rules: `references/mobile/` holds those (`navigation-and-back.md`, `design-recipes.md`, `platform-concerns.md`) and wins whenever the two disagree. Patterns of phone screens that other assets already describe are listed in "Carried elsewhere" at the end.

## MP1. The personal home and the detail screen

**Personal home** (parcel delivery, doctor list, property after). A single column, a side margin of 16 to 24 pt, in this order from the top:

| Zone | Size and spacing | Share of the screen |
| --- | --- | --- |
| Status bar and safe area | The system inset (about 59 pt on a notched iPhone) | about 7% |
| Greeting header | A round avatar of 44 pt, then two lines: a small muted "Good morning" (13 pt) over the name (22 to 24 pt, semibold); a 44 to 48 pt round notification button at the other end with a small count dot (the avatar and the button may swap sides). An optional one-line subtitle (13 pt, muted). Height about 64 to 72 pt | about 8% |
| Search | 16 pt below the header. A 48 to 52 pt high field, radius 16 pt to full, a tonal fill (no outline), a search icon at the left, and a set-apart action (scan, filter) as a 36 to 40 pt square button inset 6 pt at the right | about 6% |
| Quick actions | 16 pt below. Icon tiles: four tiles of 56 to 60 pt (radius 18 pt, one tile filled in the primary, the others tonal) with a 12 pt label under each, about 84 pt in all; or chips of 40 pt height with an icon, a text, and the active chip filled | about 10% |
| Section header | 20 pt below. The title 17 pt semibold at the left, a "See all" link 13 pt at the right, 12 pt above the content | about 3% |
| Highlight card | One card of 190 to 210 pt height, radius 24 to 28 pt, filled in the primary or a pale tint of it, with the identifier as the largest text, a route or a meta row, and the staged status. Neutral cards below it (about 120 to 150 pt each) repeat the same structure on white or a tonal surface | about 23% for the highlight, 14 to 17% for each neutral card |
| Promo or list below | 14 to 16 pt gap between cards; the first neutral card or a promo of about 120 pt shows above the fold | the rest |
| Bottom bar (MP2) | 62 pt pill plus its margin, or a standard bar of 49 pt plus the inset | about 10% |

Read it as one highlight per screen, with at most one filled primary surface in view (`polish-pass.md`, operations 2 and 8). A headline-led variant (the doctor list, the nature home) puts an oversized two-line headline (32 to 36 pt, the key word in the accent) between the header and the chips, about 11% of the screen; keep the first action above the fold on a 667 pt tall phone, or shrink the headline.

**Detail screen** (doctor appointment, nature detail). A top zone of about 30% of the screen height holds a 48 pt round back button at the left and a round favorite or share button at the right (both on the surface or on glass over a photo), then a muted date (14 pt), the title (24 to 28 pt, semibold, two lines at most), and an identifier. A cut-out portrait or a photo takes the right 50% to 55% of the width and rises behind the text group; the text group stays in the left 45%. Below, cards in a single column with 12 to 16 pt gaps, the first overlapping the zone's bottom by about 12 pt: a status card (about 14% of the height, a confirmed pill at the top right, a dotted timeline between two times with a round marker; `visual-patterns.md`, Block patterns, Staged status), one colored container with two nested option cards (about 23%), an icon grid, and a closing banner with one pill action. The main action of the screen sits in the last card or in a bar above the safe area, never inside the top zone. Long content scrolls under the top zone; the back button stays reachable (pinned, or the bar that reappears on scroll up).

## MP2. The floating pill bottom navigation

A bottom bar that floats above the content as a pill, instead of a full-width bar.

- **Size.** The pill is about 62 pt high, 84% to 93% of the screen width (a side margin of 16 to 26 pt), fully rounded, on a surface of the recipe (white with a soft shadow, `0 8 24` at 12% black, or a dark navy or near-black pill; glass only when the recipe is `liquid-glass`). Its bottom edge sits at the larger of the safe-area inset and 16 pt from the screen bottom, so the home indicator never touches it.
- **Items.** Four or five (three to five is the rule of `references/mobile/design-recipes.md`). The active item is labeled: a tonal capsule of about 100 by 44 pt holding the icon and the label (14 pt), while the others show an icon of 24 pt only; or all items keep a 12 pt label under the icon and only the active one is filled. Each item has a hit area of 48 by 48 pt at least, even when its icon is 24 pt.
- **Center action.** The primary action of the app (send, add, scan) is a round button of 44 to 48 pt in the primary with a white icon, in the middle of the pill; on a standard tab bar it may rise about 16 to 20 pt above the bar's top edge. It is one action, not a destination: it opens a sheet or a flow, and with it the pill has four or five slots in all. An app with no single dominant action has no center action.
- **State.** The active item changes with a 200 ms ease-out (`--ease-ui`); the selected tab keeps its own stack (`references/mobile/navigation-and-back.md`). A badge is a 8 pt dot or a count pill at the icon's top right.
- **Under the bar.** Content scrolls under the pill, and every scroll view gets a bottom padding of the pill height plus its offset plus 16 pt, so the last row is never covered. A floating action (`design-system/styles/liquid-glass.md`, floating glass action) sits above the pill, not on it.
- **Standard tab bar instead.** Use the platform tab bar (full width, 49 pt plus the inset, labels under every icon) when the app has more than five destinations, when users switch destinations all day (a banking or messaging app), when the product is a tool and not a personal home, or when the platform's own feel matters more than the brand. The rules of `references/mobile/design-recipes.md` (bottom navigation of three to five destinations, safe areas) and `references/mobile/navigation-and-back.md` (each tab keeps its stack; back behavior) hold above this pattern: the pill changes how the bar looks, not how it behaves.

## MP3. Image forms on a phone

**Organic image mask** (nature home). A hero image inside a rounded blob, not a rectangle: about 87% to 92% of the screen width and about 40% of its height, centered, on a pale tonal ground of the surface family. The mask is a closed curve of four cubic segments with radii that differ by about 10%, so it reads as a pebble, not a circle. In bounding-box units, as a clip path: `M0.52,0.01 C0.80,0 0.99,0.22 1,0.52 C1.01,0.80 0.80,1 0.50,0.99 C0.20,1 0,0.78 0.01,0.48 C0.02,0.20 0.24,0.02 0.52,0.01 Z` (inferred; scale it to the box). Build it with an `svg` `ClipPath` (React Native `react-native-svg`), a `CustomClipper` path (Flutter), or CSS `clip-path: path()` on the web. Text and meta sit on the image in a centered group at the lower third, over a darkening gradient of 0.35 to 0.5 opacity so white text holds 4.5:1, with a glass pill action (`Start trip`) below. A subject such as a treeline may rise over the top edge of the mask: use a cut-out of the subject over the mask, and keep the pill action inside the mask. Not for dense data, and not behind a form.

**Round floating button that cuts the image edge** (nature detail, the favorite star). A round button of 64 to 72 pt, a white or glass surface, a 24 to 28 pt icon in the accent, a soft shadow (`0 6 16`, 18% black). Its center sits on the lower edge of the photo: about 40% of its height over the image and 60% over the surface, at the right side with a margin of 20 to 24 pt. It is a real control with a 48 pt hit area, and the title below it starts at least 16 pt under its lower edge, so nothing it covers is text. Header buttons stay at 44 to 48 pt; the floating one is bigger because it is the one action of the image.

**Detail photo that fades into the surface.** The photo fills the top 45% to 50% of the screen, full width, under the status bar. Over its lower 40% lies a gradient from transparent to the exact surface color (not black), with stops at about 0, 0.5, and 1 of the gradient height with opacities 0, 0.6, 1 (three or four stops avoid a visible band; an eased curve is better than a linear one). Equivalents: a `LinearGradient` overlay in React Native, a `ShaderMask` or a gradient `DecoratedBox` in Flutter, `mask-image` on the web. The title, the chips, and the meta sit on the surface part, below the stop where opacity reaches 1, never on the fading photo, so contrast is measured against the surface. In dark mode the gradient ends in the dark surface; the stops stay. The curved bottom of the photo in the reference is a radius of about 32 pt on the surface card that rises over the photo; use it with the round button above, or use the fade, not both.

## Carried elsewhere

| Pattern of a phone screen | Where (`path, Section`) |
| --- | --- |
| Staged status as a stepper or a timeline, same data in two forms | `references/patterns/visual-patterns.md, Block patterns (Staged status)` |
| Highlight card among neutral cards | `references/patterns/visual-patterns.md, Block patterns (Highlight card among neutral cards)` |
| Route row (origin, dashed line, destination) | `references/patterns/visual-patterns.md, Block patterns (Route row)` |
| Cover card and side image fade | `references/patterns/visual-patterns.md, Block patterns (Cover card)`; `references/patterns/visual-patterns.md, Block patterns (Side image fade)` |
| Colored container with nested cards, icon grid, stacked avatars with "+N" | `references/patterns/visual-patterns.md, Block patterns (Colored container with nested cards; Icon grid; People in a block)` |
| Personal mobile home, soft information cards, headline-led home (structure only; the sizes are above) | `references/patterns/visual-patterns.md, Page and section patterns (Personal mobile home; Soft information cards; Headline-led content home)` |
| Why the greeting and the search are built that way, and the fifteen polish operations | `references/frontend/polish-pass.md, Operations (1, 2, 8, 12, 13)` |
| A 3D illustration as an accent in a promo card | `references/frontend/polish-pass.md, Operations (8)`; `references/frontend/dashboard-signature.md, The character (Illustration)` |
| Glass control bar, tinted glass buttons, floating glass action | `design-system/styles/liquid-glass.md, Tinted glass, control bar, and floating action` |
| Back behavior, tabs with their own stacks, sheets | `references/mobile/navigation-and-back.md` |
| Recipe identity in native rendering, safe areas | `references/mobile/design-recipes.md, Recipe identity on mobile; Mobile conventions` |
| Phone placement of a composed screen | `references/frontend/responsive-art-direction.md` |

## Touch, contrast, and motion

These hold for every pattern above and are stated once elsewhere, not restated here: touch targets of at least 48 by 48 dp and text that scales with the system setting (`references/mobile/design-recipes.md, Mobile conventions`; `references/mobile/platform-concerns.md, Adaptive UI and accessibility`); text over an image or a tinted card keeps 4.5:1 and a muted label is not an exception (`rules/global/writing-and-visual-style.md`, `references/frontend/polish-pass.md`, operation 13); and under reduced motion the screen shows its final frame, with no tab or fade animation (`references/mobile/platform-concerns.md`, `references/frontend/motion.md`).
