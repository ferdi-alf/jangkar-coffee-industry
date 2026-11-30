# Visual review

Review a section from its rendered screenshots at 360, 768, and 1440 px, never from the code alone. Every item gets "ok" or "gagal" with the screenshot and the area ("1440, kanan atas: beam menimpa judul"). Scores without a named problem are not a review.

## Idea and hierarchy

- [ ] The focus is obvious within two seconds at every width; there is one focal anchor, not several competing.
- [ ] The section has one idea that can be named in a sentence, and the visuals express it. A grid of equal cards is a failure unless equality is the message.
- [ ] Headings, body, and actions read in the intended order; the call to action is not lost in decoration.
- [ ] The main button is the most visible control: at least 3:1 against the background behind it, its text at least 4.5:1.

## Meaning

- [ ] Every line, beam, orbit, or connector joins things that are related in the content, and the relationship is also readable without the line (labels, grouping, order).
- [ ] Illustrations and objects relate to the product or the content; a generic blob or stock 3D shape is a failure.
- [ ] No invented data: numbers, logos, years, and names come from a source or are marked "Contoh".
- [ ] The section is not a copy of a reference (copy check of `references/frontend/design-intelligence.md`), and its supporting objects come from the product's story, not from a list of what the reference shows.

## Surface and color

- [ ] The background supports the content: text over fields, washes, or images keeps 4.5:1 contrast (check the worst spot, not the average).
- [ ] At most one color break or emphasis block per region, and it marks the most important block.
- [ ] Icon badges and accents share one tone (the primary); every semantic color (green, yellow, red, blue) on screen states a meaning the text also says. Cards differing only in icon color are a failure.
- [ ] Only the recipe's surfaces and allowed treatments; nothing hard-coded that breaks in dark mode.
- [ ] Colors come from the palette in `docs/design/direction.md`; no color invented for one section.

## Type and copy

- [ ] Display and body type stay within `references/frontend/typography.md`; the phone screenshot reads without effort.
- [ ] The copy passes `skills/copywriting/SKILL.md`: no meta-copy, no UI instructions as headlines, no wordplay that needs context.

## Rhythm and variety

- [ ] The section differs from its neighbors in at least one of alignment, density, or surface.
- [ ] It does not repeat the form of a worked example or another section of the same page without a content reason.
- [ ] No label, ribbon, or marquee on the edge between the hero and the next section; no card carries a sequence number.

## Responsive

- [ ] At 360 px: no horizontal scroll, no clipped text, labels readable (at least 14 px), tap targets at least 40 x 40 px.
- [ ] The mobile layout is designed (topology changed where needed), not the desktop drawing scaled down.
- [ ] Panels side by side have equal height on wide screens; an empty one shows its `EmptyState`, not a lone line of text.
- [ ] Connectors and overlays line up with their elements at all three widths; nothing points at empty space after reflow.
- [ ] At 768 px the layout is neither a stretched mobile nor a squeezed desktop.

## Motion

- [ ] Animations explain arrival, relationship, or response; nothing loops forever on screen without reason, and nothing animates off screen.
- [ ] Reduced motion shows a complete final state (emulate it in the browser devtools or with Playwright `page.emulateMedia({ reducedMotion: 'reduce' })`, or read the still-tier code path).
- [ ] Scrolling stays smooth with the section on screen (blur and WebGL limited).

## Performance and assets

- [ ] The LCP element is the heading or the main image, loaded eagerly with an explicit size.
- [ ] Images, models, and loops are HD: at least twice their display size (`media-resolution`), no loss visible at 100%, each with its loading strategy (`references/frontend/visual-assets.md`, Quality first, then loading); no layout shift when they load.
- [ ] Open asset slots show their "aset menyusul" marker and are listed in `docs/asset-requests/`.

## Polish

- [ ] Every operation of `references/frontend/polish-pass.md` that applies is done; a skipped one has its reason in the trace.
- [ ] No symptom of the before is left: outlines everywhere, a faint selected state, controls of different kinds in one row, a full-bleed promo louder than the content, duplicated controls, a floating action resting on text.

## UX laws

Applied from `references/frontend/ux-laws.md`; name the element checked for each.

- [ ] Hick: one primary action on the screen; navigation of at most about seven items.
- [ ] Fitts: the main action is large and close to where the eye and thumb already are; touch targets at least 44 px.
- [ ] Von Restorff: one emphasis per region.
- [ ] Proximity: the space inside a group is smaller than the space between groups.
- [ ] Jakob: logo, navigation, and menu work where people expect them.
- [ ] Doherty: every press gets visible feedback at once.
- [ ] No dark pattern (fake scarcity, preselected extras, confirmshaming).

## Report

```markdown
| Item | Hasil | Bukti |
| --- | --- | --- |
| Fokus jelas | ok | 360/768/1440 |
| Makna konektor | gagal: garis ke kartu "Kontak" tidak punya hubungan | 1440, kanan bawah |
```

End with the verdict (`lolos` or `belum lolos`), the scores of the quality rubric (`references/frontend/quality-rubric.md`, at 1440 and 390 px with evidence), and the fixes for each failure, smallest first.
