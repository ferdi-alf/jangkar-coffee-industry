---
name: reference-analysis
type: skill
scope: global
version: 0.5.0
status: draft
description: Use when Ferdi gives screenshots, images, or links as design references - read each as design DNA, match it to the visual pattern library, decide the aspects each reference contributes (several combined by aspect, a single one limited to a few), adapt them to the product's purpose, map the result to components, and write an implementation spec a frontend task can build from.
depends_on: [design-intelligence, visual-patterns, section-spec, component-mapping, polish-pass]
stacks: []
verification: "From two or more screenshots, the output names observed, inferred, and unknown findings per reference, the patterns matched or proposed, which aspect each reference contributes, the components to use or build, and a spec with no decision left to guess"
---

# Reference analysis (reference to specification)

Turns visual references into a buildable spec, so that "buat seperti ini" never means copying a screenshot. Knowledge comes from `references/frontend/design-intelligence.md` (design DNA) and `references/patterns/visual-patterns.md`; this skill applies them. Stage 5 (`skills/design-direction/SKILL.md`, step 3) uses it, and so does any later request that comes with references.

## Paths

Inside a synced project the workbench files are under `.workbench/`; inside the workbench they are at the root; from the `workbench` plugin at `${CLAUDE_PLUGIN_ROOT}/`.

## When to use

- Ferdi attaches screenshots or links and says "seperti ini", "ambil gaya ini", or "gabungkan".
- Stage 5 has reference images.
- A new image arrives in the workbench library inbox `reference-images/inbox/`. Follow `reference-images/inbox/README.md`: the analysis gets record frontmatter (`docs/frontmatter.md`, Reference records), the pair is filed in its folder, the README gets a row with the record id, and `npm run reference:index -- check` passes.

## Steps

1. **Collect.** List every reference with where it came from. A reference from a client project or a commercial template is evidence only: its branding, copy, art, and data are never reused. A reference can also be a draft to improve (an old screen, a quick mockup, a screenshot that is "kurang lebih seperti ini"): read it as a "before". Keep its content, functions, and structure; take nothing from its styling; the result passes every operation of `references/frontend/polish-pass.md`.
2. **Design DNA per reference.** Read each one on the twelve dimensions of `design-intelligence.md` and mark every finding observed, inferred, or unknown. A screenshot never proves motion or interaction; write those as inferred or unknown.
3. **Match patterns.** Name the patterns of `visual-patterns.md` each reference shows. A pattern that is not in the library gets a short description (structure, type and color behavior, components, fits, avoid) marked "pola baru"; the learning loop can lift it later.
4. **Combine by aspect.** When there are several references, decide which aspect each one contributes (typography from one, card composition from another, navigation from a third, palette from a fourth) and resolve conflicts into one identity: one type system, one color system, one radius scale, one surface. Never paste screens side by side.

   A single reference follows the same rule: write the aspects it contributes and the aspects it does not. Ferdi's words name the aspects ("warnanya seperti ini"); when he names none, propose at most two or three, and the distance of each direction from the reference (`design-intelligence.md`, "Distance from a reference").
5. **Adapt to the product.** Start from the purpose lines (`design-intelligence.md`, "Purpose first"): a pattern that does not serve them is dropped, however striking it is in the reference. Check every pattern against the product, the platform conventions (touch targets, navigation, safe areas on phones), the data density, and the recipe. Write what changes and why.
6. **Map to components.** For each part of the spec, name the ui-react component, or the entry of the component registry `design-system/registry.yaml` (purpose, best and worst fits, cost, mobile fallback, license), that builds it. Mark what has to be built and where (project code, or a candidate for the workbench through the learning loop).
7. **Write the outputs:**
   - `docs/design/reference-analysis.md`: per reference the design DNA table, the patterns, the aspect it contributes, and what is left out;
   - the implementation spec: `templates/section-spec.md` for a heavy visual page, or the "Komposisi" part of the feature spec for an app page;
   - rows in `docs/design/component-mapping.md` for every decorative or animated component (reason, cost, fallback);
   - token suggestions for `docs/design/tokens.json` when the references change the palette, type, or radius (proposed to Ferdi, never applied silently).
8. **Show Ferdi** the combined direction in a few lines with one or two alternatives when the references pull in different directions, then hand the spec to the frontend task.
9. **In the workbench library** (Must for every model): every record carries its provenance and license; third-party, marketplace, and client work is `pattern-only`; images are never committed; `platform` (web, mobile) and `surface` are separate labels; a pattern that no asset carries becomes a gap or a ledger entry `celah-pustaka`, never a silent addition to an asset; one image is never a global preference (taste profile S-50). To find earlier references, run `npm run reference:index -- query` with labels or `--text`: a text-only agent reads the record and the asset in `carried_by`; a vision agent can also open the image paths it prints.

## Output

`docs/design/reference-analysis.md`, an implementation spec, component mapping rows, and token suggestions. In the workbench library: `<slug>.md` with record frontmatter next to its images, filed from the inbox, a `shows` sentence in the record, and `npm run reference:index -- readme --write` to regenerate the table in `reference-images/README.md` (never edit that table by hand).

## Common mistakes

- A style label ("dark minimalism") instead of the decisions that make the design.
- Claiming an animation from a still image.
- Copying a logo, a photo, or a client's wording.
- Combining references screen by screen instead of aspect by aspect.
- Treating the only reference as the target ("setara referensi") instead of as evidence (Evaluasi Real Project #2, RP2-03).
- Mapping each element of the reference to an equivalent in the product: the fruit around a soda can becomes buttons and needles around a jacket.
- Turning barely visible details of a reference into required assets.
- Keeping a desktop composition on a phone without redesigning it.
- Labeling a surface as a platform: a dashboard is a surface, web is its platform.
- Writing a record for an image you have not seen; a text-only session cannot ingest images.
