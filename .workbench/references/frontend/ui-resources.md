---
name: ui-resources
type: reference
scope: global
version: 0.8.0
status: draft
description: Where UI code comes from and in what order - the approved motion stack (ADR-0053), project components and ui-react first, then the free libraries React Bits, Magic UI, Aceternity, Lightswind, and shadcn, searched by every agent with ui-sources.mjs and recorded as a sweep per slot, with 21st.dev only by permission - how each is reached (registries over HTTP, MCP for Claude Code, the shadcn CLI), licenses, the review of a registry item, the adaptation to tokens and to the ambient loop controller, the candidate record, and the adoption checks.
depends_on: [agent-tool-safety, external-resources, dependency-currency, search-first, motion]
stacks: []
verification: "Every decorative or animated element of a page has a sweep of at least three libraries in docs/design/source-sweep.json and a decided source in component-mapping.md (ui-sources.mjs check passes); every component taken from a library has a candidate record with source, license, reviewed flags, and the token and loop adaptation; no purpose has two implementations from different sources"
---

# UI resources

The composition decides what a section needs; this reference decides where the code comes from. The free libraries hold hundreds of animated pieces, text effects, and background animations (Ferdi, 2026-11-10): an agent looks there before writing its own, and combines them with the assets of `references/frontend/asset-tools.md` (a library background behind a Blender product, a generated image under a library text effect). Each piece still brings dependencies, global CSS, a loop, and its own look, so it is reviewed and adapted before it ships. Checked against the registries on 2026-11-10; free tiers only.

## Order

1. **The project's own components.** Search first (`skills/search-first/SKILL.md`, the `codebase-explorer` agent on a large codebase).
2. **`@workbench/ui-react`.** Already follows the recipes, tokens, states, and accessibility rules.
3. **shadcn registry.** Accessible primitives and blocks; the base the others build on.
4. **The effect libraries: React Bits, Magic UI, Aceternity, Lightswind.** Animated pieces, text effects, cards, marquees, and background animations (aurora, beams, silk, grids, particles, shaders). Search all four for every slot and pick on fit, not on the order of this list.
5. **21st.dev.** Only when Ferdi allowed it for the project (see below).
6. **Build it.** When nothing fits, or when adapting a candidate costs more than writing it from the composition blueprint; the reason goes into the component mapping. The reason is about fit (the form, the composition, the behavior), never only that the candidate needs a package of the approved motion stack (ADR-0053; `ui-sources.mjs check`, row `write-own-reason`).

Stop at the first source that fits. Never install the same purpose (an animated beam, a marquee) from two sources. An effect (an atmosphere, a text animation, a beam, a grid, particles) is searched in the effect libraries before it is written by hand: start from the Atmosphere index below, and write in the mapping's Alasan how the piece is composed (scaled, cropped, recolored, combined), not only why it was picked.

## Sources

| Source | Registry (shadcn format) | License of the free part | Usual dependencies | Notes |
| --- | --- | --- | --- | --- |
| React Bits | `@react-bits`, about 320 components in four variants each (JS or TS, CSS or Tailwind); take `-TS-TW` | MIT + Commons Clause: free in personal and client projects, the components may not be resold as a product | Varies: none, `motion`, `gsap`, `three`, `ogl` | Many backgrounds are WebGL with their own `requestAnimationFrame` loop |
| Magic UI | `@magicui`, about 80 components | MIT | `motion` | MCP `magicui` (`@magicuidesign/mcp@2.0.0`) for Claude Code |
| Aceternity | `@aceternity`, about 320 items (components and blocks) | Aceternity License: unlimited end products for yourself or clients; no resale, no redistribution of the source, no templates for marketplaces | Varies: `motion`, `three`, `@tabler/icons-react` | Registry health "degraded" (some items fail validation). Several items use an `animate-<name>` class whose keyframes they do not ship: add them, or the effect stands still |
| Lightswind | `@lightswind`, about 220 components | MIT | `framer-motion`, `clsx`, `tailwind-merge` | Its MCP (`lightswind-ui-mcp`) is retired: its catalog host `pro.lightswind.com` no longer exists (2026-11-10). Never use the README's `@lightswind/mcp-server` either: that npm name is unclaimed |
| shadcn | built in | MIT | Radix, `class-variance-authority`, `tailwind-merge` | MCP `shadcn` (`npx shadcn@4.22.1 mcp`) for Claude Code |
| 21st.dev | - | Per component, shown on the item | Varies | Ferdi's own connector (account and key). On the free tier `search` (metadata) and `search_logo` are free; `get_component` and `generate` are paid. Use `search_logo` for brand and technology logos. Permission per project in `docs/design/direction.md` |

Versions are pinned in `scripts/lib/mcp-servers.mjs` and in `ui-sources.mjs`. Updating them follows `rules/global/dependency-currency.md` (latest stable, at least seven days old).

## Approved motion stack

On a landing page and in a creative section these packages are approved (ADR-0053, Ferdi 2026-11-14): adding one is not a level 2 finding (`rules/global/agent-tool-safety.md`), and "the candidate needs it" is not a reason to write a piece by hand (`ui-sources.mjs check`, row `write-own-reason`). The code that uses them is still reviewed. Licenses and versions were checked on the npm registry on 2026-11-14; the range starts at the newest stable release at least seven days old.

| Package | For | License | Range | Skill |
| --- | --- | --- | --- | --- |
| `motion` (`motion/react`; `framer-motion` is its old name) | Component motion, `useScroll` and `useTransform`, layout animation; most Magic UI, Aceternity, and Lightswind items | MIT | `^14.10.1` | `skills/motion-design/SKILL.md` for the plan |
| `gsap` with ScrollTrigger, SplitText, Flip, and its other plugins; `@gsap/react` (`useGSAP`) | Timelines scrubbed by scroll, pins, a cinematic sequence and its segmented timeline | GSAP Standard "No Charge" License: any website including client work; approved for the workbench's projects (Ferdi, 2026-11-15: "pasang saja"). The license itself forbids visual no-code animation builders: reread it when the project is one | `^3.15.1`; `@gsap/react` `^2.1.2` | `skills/gsap/SKILL.md` |
| `lenis` | Optional smooth scroll over native scroll | MIT | `^1.3.27` | `scroll-journey.md`, Techniques |
| `three` | Real 3D, large particle counts, shaders | MIT | `~0.187.0` | `skills/threejs/SKILL.md` |
| `@react-three/fiber` | three.js in React, a camera rig driven by scroll (React `>=19 <19.4`) | MIT | `^9.8.2` | `skills/threejs/SKILL.md` |
| `@react-three/drei` | R3F helpers: loaders, environment, controls, text | MIT | `^10.7.9` | `skills/threejs/SKILL.md` |
| `@lottiefiles/dotlottie-react` (`@lottiefiles/dotlottie-web` underneath) | Lottie and dotLottie, a frame set from the scroll progress | MIT | `^0.21.1` | `scroll-journey.md`, Techniques |

Install a package when the direction's motion plan (ADR-0054) or a section's visual form names it, at the foundation or at the first section that needs it; the starters do not ship it. One implementation per purpose still holds: never `motion` and `framer-motion` together, never two libraries writing one stage property. The creative code budget of `creative-visuals.md` holds, with 3D loaded by dynamic import.

## Atmosphere index

The effects Ferdi names (taste profile L-11) mapped to real items. Found with `ui-sources.mjs search "<words>"` against the live registries and read with `view` on 2026-11-14; only items the search returned that day are listed. Dependencies and flags are what `view` reported; "-" means the registry item declares none, which for WebGL items usually means raw WebGL or a bundled helper, so read the source anyway. Run the search again for the project: registries change, and Aceternity hides some items behind its paid tier (`image-particles` and `background-grid-with-dots` answered 401 on that day).

| Effect | Items | Dependencies | Review flags |
| --- | --- | --- | --- |
| Aurora | `@react-bits/Aurora-TS-TW`, `@react-bits/SoftAurora-TS-TW`, `@lightswind/aurora-shader` | - | loop-raf, webgl (the React Bits pair already pause off screen) |
| Aurora in CSS | `@aceternity/aurora-background` | - | loop-css, missing-keyframes: add its `@keyframes` |
| Particles | `@react-bits/Particles-TS-TW` | - | loop-raf, webgl |
| Particles in canvas 2D | `@magicui/particles` | - | loop-raf: wrap with `useAmbientFrames` |
| Dither | `@react-bits/Dither-TS-TW`, `@magicui/dither-field` | - | loop-raf, webgl |
| Orb | `@react-bits/Orb-TS-TW` | - | loop-raf, webgl |
| Liquid or refraction | `@react-bits/LiquidChrome-TS-TW`, `@react-bits/LiquidEther-TS-TW` | - | loop-raf, webgl |
| Liquid glass on a control | `@aceternity/liquid-glass` | - | raw-html: read what it injects; compare with the `liquid-glass` recipe |
| Shader or silk background | `@react-bits/Silk-TS-TW`, `@lightswind/shader-background` | - | loop-raf, webgl (the Lightswind one has no pause: add one) |
| Beams and light rays | `@react-bits/Beams-TS-TW`, `@react-bits/LightRays-TS-TW` | - | loop-raf, webgl |
| Beams in CSS | `@aceternity/background-beams` | `motion` | loop-css |
| A beam that connects two elements | `@magicui/animated-beam` | `motion` | - |
| Grids | `@magicui/flickering-grid` | - | loop-raf |
| Animated grid | `@magicui/animated-grid-pattern` | `motion` | - |
| Split text | `@react-bits/SplitText-TS-TW` | `gsap@^3.13.0`, `@gsap/react@^2.1.2` | loop-raf |
| Blur and decrypt text | `@react-bits/BlurText-TS-TW`, `@react-bits/DecryptedText-TS-TW` | `motion@^12.23.12` | DecryptedText: interval |
| Text animate | `@magicui/text-animate` | `motion` | - |

Every dependency in this table is in the approved motion stack, so none of them is a reason to write the effect by hand. An item may pin an older major of a package than the approved range (React Bits pins `motion@^12`): install the approved range once for the project and check that the item builds and moves, rather than installing a second version.

## Searching: every agent, with or without MCP

`.mcp.json` is read by Claude Code only; Codex, Gemini, and other agents see no MCP server from it, and even the shadcn MCP sees only the registries listed in a `components.json`, which a project at stage 5 does not have yet. The libraries publish their registries over HTTP, so the search is a script any agent can run:

    node .workbench/skills/design-direction/scripts/ui-sources.mjs search "aurora background" --slot hero-background --log docs/design/source-sweep.json

- `search` reads React Bits, Magic UI, Aceternity, Lightswind, and shadcn (indexes cached for a day), ranks the items that match every word first, and prints each candidate with its demo link and install command. `--slot` and `--log` record the search for the slot; search a slot again with other words when the first query finds nothing that fits. The query is a generic description of the slot, never client data (`rules/global/agent-tool-safety.md`).
- `view @aceternity/aurora-background` prints the files, dependencies, CSS it adds, and the review flags: loops (`requestAnimationFrame`, keyframes, infinite motion), WebGL, network calls, `eval`, env or storage access, raw HTML, and keyframes the item uses but does not ship. `--out <folder>` stages the files for reading, never into the app.
- `registries` prints the `registries` block for the app's `components.json`, so `shadcn add` and the shadcn MCP reach all four libraries.
- `check docs/design/component-mapping.md` measures the sweep before the gate:

  | Row | Fails when |
  | --- | --- |
  | `sweep-done` | a decorative or animated element has no sweep slot, or its slot is not in the log |
  | `sweep-wide` | a slot was searched in fewer than three libraries (a warning names the ones that could not be reached) |
  | `source-decided` | an element has no source: a registry item, `ui-react`, `proyek`, `aset`, or `tulis sendiri: <reason>` |
  | `source-from-sweep` | (warning) the chosen item is not among the slot's candidates |
  | `role-named` | a piece has no role in the composition (atmosfer, fokus, penghubung, bukti, tekstur, aksi, transisi) |
  | `write-own-reason` | a `tulis sendiri: <reason>` whose only reason is that the candidate needs a package of the approved motion stack (`APPROVED_MOTION_STACK` in the script). A reason about fit passes |
  | `view-missing` | a library row with status `dipakai` or `diadaptasi` whose item has no logged `view` |
  | `status-named` | (warning) a library row with no status, so old mappings still load |
  | `adoption` | (warning, reported at the gate) the count of elements by source: library, ui-react, proyek, aset, tulis sendiri, acuan. It warns when no element comes from a library: a question for the gate, not a failure and not a quota. An `acuan` row counts as `acuan`, not library |

  It runs with design-direction step 6 and again before the creative build; Ferdi sees its table at the gate.

**Honest source labels (Must, ADR-0060).** A library row in `docs/design/component-mapping.md` carries one of three statuses in its Status column: `dipakai` (the library code installed as is), `diadaptasi` (installed and changed), or `acuan` (inspiration only; the piece is written by hand and does not count as from a library). `dipakai` and `diadaptasi` are allowed only after the item's code was opened with `view <id> --log docs/design/source-sweep.json`, which records it in the sweep log (`view` also logs to `docs/design/source-sweep.json` by default when that file exists); `check` fails `view-missing` for a claimed item with no logged view. Searching alone is not looking at the code: if the code was not opened, write `acuan`.

The `shadcn` and `magicui` MCP servers are an optional way to fetch an item's code in Claude Code (equivalent to `view`); when one is used, still run `view --log` once so the check sees it. An MCP server that is not used is not a defect; the script is the path every agent can take. The servers stay useful in Claude Code for browsing, and `playwright` lets the agent open previews and pages for its own screenshots. The first sync writes `shadcn`, `magicui`, and `playwright` to `.mcp.json`; Claude Code asks each user to approve them the first time they load. `--mcp` changes the set, `--mcp none` removes it, and a sync drops the retired `lightswind` entry by itself.

## Installing in a workbench project

The starters do not ship a `components.json`. Running `shadcn init` rewrites the global CSS and Tailwind setup and would overwrite the recipe tokens. Instead:
1. Write `components.json` by hand in the frontend app (`style`, `tailwind.css` pointing at the app's CSS entry, `cssVariables: true`, aliases matching the app's import paths) with the block from `ui-sources.mjs registries`. Adding it is a level 2 change: list it in the feature spec.
2. Run `add` with `--dry-run` or `--view` first and read every file, the dependencies, and any CSS variables the item adds.
3. After `add`, review the diff: drop added CSS variables that duplicate the recipe tokens, and map colors to tokens (`bg-primary`, `var(--brand)`), never hard-coded hex.

## Composing what was taken

The libraries exist so the agent does not write code that already exists; choosing and combining their pieces takes creativity at the start (Ferdi, 2026-11-10, taste profile S-24). A library item is raw material, never a finished section:

| Step | What it means | Ferdi's portfolio |
| --- | --- | --- |
| Give it a role | Atmosphere, focus, connector, proof, texture, action, or transition: the column Peran of the component mapping | Beams is the atmosphere of the hero; the Profile Card is its focus |
| Adapt it | Color to the tokens, scale and crop to the composition, its motion to the art direction | Beams turned monochrome, so the photo stays the only color |
| Combine it | With other pieces into one object that no library ships | The Profile Card with skill chips overlapping its edges |
| Place it | Where the composition needs it, inside the section's own surfaces | The Lightswind dot grid moved inside the About panel, under hand-made circuit traces |

A page made of library pieces placed side by side, each as it ships, is the generic result Ferdi rejected. Write in the Alasan column how the piece is composed (scaled, cropped, combined, overlapped), not only why it was chosen.

**Text motion is raw material too** (taste profile S-29, `references/frontend/motion.md`, Hero motion language). The libraries carry most of what a hero headline needs, for example split, blur, rotating, decrypting, and pressure text in React Bits, text animate, word rotate, blur fade, and hyper text in Magic UI, and a text generate effect and flip words in Aceternity. Search them with `ui-sources.mjs search "text animation"`, give the piece the role `hero-headline-entrance` or `hero-text-entrance`, adapt its timing to the direction, and make the split accessible (motion.md, rule 3). A shine or gradient sweep across text is gradient text, which stays out until Ferdi decides O-01 of the taste profile.

## Adapting what was taken

| The item has | Adaptation |
| --- | --- |
| Colors, radius, shadows of its own | Map them to the recipe tokens; the piece must look right in every recipe the project might switch to |
| A CSS loop (keyframes, `animate-*`, infinite motion) | Mark its host `data-motion="ambient"` and run `useAmbientLoop` on it: the controller pauses and resumes its animations (`references/frontend/motion.md`, Ambient loops) |
| Its own `requestAnimationFrame` loop | Replace the loop with `useAmbientFrames(hostRef, draw)`; the code is copied into the project, so it is ours to change |
| A pause, `paused`, or `speed` prop | Pass it from `useAmbientPlaying(hostRef)`: `paused={!playing}` |
| An `animate-<name>` class without keyframes (often Aceternity) | Add the `@keyframes` and `--animate-<name>` to the app's CSS (`@theme` in Tailwind v4) |
| WebGL (`three`, `ogl`) | Only on a section that earns it, never above the LCP element on a phone; a still poster first |
| Network calls, `eval`, env or storage access | Reject, unless the reason is clear and harmless after reading |

The layout check holds the result: an unmarked loop, a loop that runs off screen or under reduced motion, or one seen starting, fails its row (`loops-marked`, `loops-pause`, `loops-reduced`, `loops-prestart`).

## Candidate record

Write one per component considered from outside the project, in the feature spec or the composition blueprint:

```yaml
candidate:
  source: react-bits         # shadcn | magicui | react-bits | aceternity | lightswind | 21st | project | ui-react
  item: Aurora-TS-TW
  slot: hero-background      # the sweep slot in docs/design/source-sweep.json
  purpose: one-hue light behind the product, the page's visual idea
  license: MIT + Commons Clause
  dependencies: []           # new ones are level 2, except the approved motion stack
  flags: [loop-raf, webgl]   # from ui-sources.mjs view
  reviewed: true             # source read: no network calls, env access, eval, or global CSS beyond tokens
  role: atmosphere            # atmosfer, fokus, penghubung, bukti, tekstur, aksi, transisi
  composition: behind the headline, cropped by the hero edge, monochrome in the hue
  adaptation: colors to tokens, loop through useAmbientFrames, poster for the still tier
  decision: adapt            # adopt | adapt | reject (with reason)
```

## Adoption checks

- `rules/global/agent-tool-safety.md`: read the code and the registry JSON before adding; queries contain no client data.
- Colors, radius, and shadows come from the recipe tokens.
- Motion follows `references/frontend/motion.md`: reduced motion respected, loops through the ambient controller.
- Bundle: note the added size of new dependencies.
- Accessibility: decorative effects are `aria-hidden`; interactive pieces keep focus and keyboard behavior.
