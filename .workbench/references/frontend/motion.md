---
name: motion
type: reference
scope: global
version: 0.8.0
status: draft
description: Motion rules for product UI and landing pages - three motion tiers, two named curves, one reveal treatment as the fallback for plain content (not the ceiling of a landing page), the motion plan of a landing page (a page pattern and a still, regular, interactive, or sequence mode per section, ADR-0054), the tiers of a cinematic sequence, the hero motion language of a landing page (entrance, life, response, and still per layer), accessible text splits, one-shot feedback, overlay keyframes, and reduced motion - taken as principles from Ferdi's portfolio and Vestigia projects.
depends_on: [writing-and-visual-style]
stacks: []
verification: "Every animation uses --ease-out-soft or --ease-ui, runs once per trigger, and is off under prefers-reduced-motion; overlays slide in when they mount already open (ui-react drawer test)"
---

# Motion

Motion explains a change: something arrived, moved, opened, or answered a click. It never decorates. These rules come from two of Ferdi's projects (ADR-0001: portfolio and Vestigia), taken as principles only.

## Tokens (design-system/styles/base.css)

| Token | Value | Use |
| --- | --- | --- |
| `--ease-out-soft` | `cubic-bezier(0.22, 1, 0.36, 1)` | Entrances: reveals, drawers, sheets, pages |
| `--ease-ui` | `cubic-bezier(0.4, 0, 0.2, 1)` | Quick UI changes and exits: hover, menus, fades out |
| `animate-slide-in-right` / `-out-right` | 260 ms / 200 ms | SideDrawer |
| `animate-slide-in-left` / `-out-left` | 260 ms / 200 ms | Mobile sidebar |
| `animate-pop-in` / `-out` | 200 ms / 150 ms | Dialog |
| `animate-fade-in` / `-out` | 200 ms / 160 ms | Backdrops |
| `animate-peek` | 900 ms | State illustrations (papers rise once) |

One curve for entrances across the whole product makes the interface feel like one object. Do not invent per-component curves.

## Three tiers

| Tier | When | What runs |
| --- | --- | --- |
| full | No reduced-motion preference, and a device that holds the frame budget | Everything below |
| compact | No preference, and a phone layout (below 768 px) or a device whose quality tier is compact | Reveals and overlays; no pointer effects on touch. Heavy scenes take the same look by a cheaper path before anything is removed (`creative-visuals.md`, Quality by capability). A cinematic sequence keeps its beats and segments with shorter ranges and lighter techniques (`scroll-journey.md`, Tiers) |
| still | `prefers-reduced-motion: reduce` | Nothing moves. Content shows its final, most explanatory frame; a sequence has no play segment and no scroll lock |

Creative mode (3D, particles, WebGL, scroll scenes) maps the same tiers to a full scene, a compact scene, and a still poster, with the budgets of `references/frontend/creative-visuals.md`. A page whose motion plan has a cinematic sequence (a segmented timeline, often a persistent stage with chapters and handoffs) follows `references/frontend/scroll-journey.md`, which maps the tiers to a full sequence, a compact sequence, and static chapters.

Width decides the layout; the device decides the rendering quality (ADR-0055). Before 0.36.0 the compact tier was chosen by width alone, so a fast phone got the reduced scene and a weak laptop the full one. From 0.36.0 `useQualityTier` of `@workbench/ui-react/motion` reads reduced motion and save-data first, then `deviceMemory`, `hardwareConcurrency`, and a measured frame time, and steps down one tier when frames stay over budget (`creative-visuals.md`, Quality by capability). Optimization is not reduction, and a fade is a transition, not an optimization (taste profile S-47).

In CSS, every animated class carries `motion-reduce:animate-none` or `motion-reduce:transition-none`. In JS (GSAP or motion), build animations inside `matchMedia` per tier so the still tier never creates scroll triggers. Overlays unmount at once in the still tier (`useOverlayPresence(open, 0)`).

## Rules

1. **Overlays animate on mount with keyframes**, driven by `data-state="open|closed"`, not by a transition that needs a second frame. A transition from `translate-x-full` skips when the overlay mounts already open or when the frame that sets the closed state is batched away; keyframes always run.
2. **One reveal treatment** for content entering the viewport. It is the fallback for plain content (product UI, a reading section, a section with no motion of its own), not the ceiling for a landing page: a landing page gives each section the motion mode its direction's motion plan names (Motion plan, below) and the motion of its visual form, a section in mode `sequence` follows `scroll-journey.md`, and the hero has its own language (below). The treatment: `opacity 0 → 1`, `y 24 → 0`, 0.7 s, stagger 0.09 s, `--ease-out-soft`, once (`start: top 78%`). The hidden state is set by JS only, so content stays visible if the script fails. Clear inline styles when done.
3. **Body text reveals by line**: wrap each line in `overflow-hidden` and move the inner span from `yPercent 108` to 0. **Display text may split by word or by letter** when the split stays accessible. The heading keeps its whole text for screen readers and Ctrl+F: an `aria-label` on the heading with the split spans `aria-hidden`, or a visually hidden copy. Use at most one letter-level effect per screen.
4. **Feedback runs once per action**: a sweep across a button on hover, a highlight after save, a beam between two nodes after a link. Motion on controls and on content never loops; background and complementary motion may, as an ambient loop (section Ambient loops).
5. **Every loop is an ambient loop** (a drifting aurora, particles, a marquee, the cinematic scene, a live status dot) and follows the section Ambient loops. A loader is not a loop: show a skeleton (Common mistakes).
6. **Animate `transform` and `opacity` only.** Never animate `filter`, `backdrop-filter`, `width`, `height`, `top`, or `box-shadow`. Grow a line with `scaleX`, not `width`.
7. **One owner per property.** A property is animated by one piece of code. Derive state from data (two booleans) instead of sequencing commands.
8. **No React state in scroll or pointer handlers.** Write CSS variables or `data-*` through a ref inside `requestAnimationFrame`.
9. **Durations:** 150 to 260 ms for UI, 600 to 900 ms for reveals and illustrations, at most 1.2 s for a hero line reveal.
10. **Numbers** that count up are scrubbed from the real value (`data-count`) with `snap: 1`, so the final value is correct without JS.
11. **Live lists** (a log, an activity feed, notifications): a row that arrives while the page is open enters once with `animate-feed-in` (it grows from zero height and fades in, 320 ms), so the rows below slide down instead of jumping. The first load does not animate, rows are never staggered on load, and reduced motion shows them at once. The movement reports a change, so it is not decorative motion (`ActivityFeed`, Evaluasi Real Project #1).

## Motion plan

Ferdi (2026-11-15): "cinematic scroll merupakan salah satu pendekatan motion design, bukan default untuk seluruh website", and "jangan membuat semua website terasa sama hanya karena menggunakan skill dan library motion yang sama" (taste profile S-31, S-46, S-50; ADR-0054). This section defines the motion plan once; `cinematic-layer.md`, `scroll-journey.md`, the skills creative-mode, design-direction, and build-landing-page, and the templates point here.

Every direction of a landing page states its motion plan: the page pattern, and a motion mode per section. Force: stating the plan, and the gate rule below, are must; the modes, the patterns, and the contoh are defaults, and a strong model may define its own pattern with a line on its shape.

| Mode | Istilah | What carries the section |
| --- | --- | --- |
| `still` | Diam | No motion beyond states and focus. Composition, type, color, and image carry it |
| `regular` | Reguler | Entrances, reveals, micro-interactions, ambient loops |
| `interactive` | Interaktif | Pointer response, tilt, parallax by depth, a 3D object that answers the pointer |
| `sequence` | Sekuens sinematik | A segmented timeline across one or more boundaries (`scroll-journey.md`) |

Page patterns (shapes in `scroll-journey.md`, Page patterns): `none` (no sequence: still or regular motion throughout), `opening`, `transform`, `mixed`, `late`, `episodes`, `full`, or the direction's own id.

- **From the content and the brand.** The mode of a section comes from its role and its visual form (`visual-composition.md`, A visual form per section) and from the brand's motion personality (`skills/motion-design/SKILL.md`), never from the installed stack. A section read closely (pricing, a form, a FAQ) is `still` or `regular`.
- **The hero still moves** (S-29). Its mode is `regular`, `interactive`, or `sequence`, with the hero motion language below; it is `still` only when Ferdi or the client turned motion off. A modern still page enters its hero in the order it was built (plate, subject, reading group, accent; `asset-tools.md`, A layered hero from images) and lets the rest be still or regular.
- **A page without a sequence is a designed page,** not a reduced one: the hero composition, a visual form per section, the type, the color strategy, and the images carry it (`cinematic-layer.md`, Modern still).
- **The gate** (must): for the model `sections`, when Ferdi did not ask for a cinematic page, at least one direction has no cinematic sequence (`none`, or still and regular modes only); other models and a cinematic request are not bound by it (`skills/design-direction/SKILL.md`, step 4; ADR-0063 K4). The gate message names each direction's plan in plain words.
- **Written down:** the plan in `docs/design/direction.md` and at the top of `docs/design/motion-spec.md` (`templates/motion-spec.md`, Rencana gerak), and the mode of each section in its section spec (`templates/section-spec.md`, Mode gerak).
- **Marks, measured from 0.36.0:** `data-motion-plan="<pattern id>"` on the page root and `data-motion-mode="<mode>"` on each section.

Contoh (a gate message for one product, one line per direction):
- Arah A: film scroll di awal saja (`opening`); hero menyatu ke section dua, sisanya reguler.
- Arah B: tanpa film scroll (`none`); hero masuk berlapis, section lain diam atau reguler, kekuatannya di foto dan huruf.
- Arah C: tiga sekuens terpisah (`episodes`); tiap sekuens punya objek dan tujuannya sendiri, dengan section biasa di antaranya.

## Hero motion language

A landing hero moves with variety (taste profile S-29). Entri 2e entered its headline once and then stood still. Ferdi: "tiada variasi lain seperti animate text, animate elemen lain?" Write one row per layer in the section spec (`templates/section-spec.md`, Motion dan interaksi), with four states:

| Layer | Enters | Lives (idle) | Responds | Still (reduced motion) |
| --- | --- | --- | --- | --- |
| Atmosphere (light, particles, liquid, aura) | Fades and drifts in with the page | A slow ambient loop of 6 s or more, paused off screen (Ambient loops, below) | Shifts a little with the pointer or the scroll | Its still frame |
| Subject | Rises or settles into its pose: 0.96 to 1 in scale, a few degrees of turn, a blur of 8 px to 0 | May float 4 to 8 px or about 2 degrees over 6 to 8 s; never a 360-degree turn on its own (S-22) | A pointer tilt of up to about 8 degrees, a scroll hand-off to the next section | Posed and still |
| Headline | A technique the direction names: a mask up by line, blur to sharp by word, a letter stagger, a weight or width change on a variable font, or a scramble for a technical brand | Still: text never moves while it is read | - | Shown at once |
| Supporting text | Fades up after the headline, 0.1 to 0.2 s apart | Still | - | Shown at once |
| Actions | Appear last | Still | Hover and press feedback; a magnetic pull or a shine on the main one | Shown at once |
| Secondary pieces (props, chips, proof cards, annotations) | Slide in from their edge, or pop in a stagger | Props from the product's story may drift in parallax | Move apart from the pointer, follow the scroll | In place |

- **One timeline,** about 1.2 to 2 s from the first frame to the last action, ordered by the reading path. The page is usable at once.
- **At least two techniques.** The headline does not use the same entrance as everything else, and something beyond the text moves.
- **Library pieces are raw material.** Take text animations from React Bits, Magic UI, and Aceternity (`references/frontend/ui-resources.md`), adapt them to the direction, and make the split accessible (rule 3).
- **Measured.** The layout check warns when the headline does not enter or when no other layer moves (`hero-entrance`). It fails when the entrance still plays under reduced motion (`hero-entrance-reduced`).

## Ambient loops

Ferdi (2026-11-09): background and complementary animation may loop, as long as the user never pays for it. Every condition below is measured by the layout check.

| Condition | How | Layout check row |
| --- | --- | --- |
| Marked | The element, or its container, carries `data-motion="ambient"`; the scene keeps `data-cinematic="scene"` | `loops-marked` |
| Starts before it shows | An IntersectionObserver with `rootMargin: "33% 0px"`: the loop runs from a third of a viewport before the element enters the screen, so nobody sees it start | `loops-prestart` |
| Stops off screen and in a hidden tab | The same observer, and `visibilitychange` | `loops-pause` |
| Resumes where it stopped | CSS animations are paused and played, never restarted; a canvas loop limits its frame delta (`frameClock`), so it does not jump by the whole time it was paused (`THREE.Clock.getDelta()` would) | through the controller |
| Still under reduced motion | `prefers-reduced-motion: reduce` shows one still frame | `loops-reduced` |
| Cheap | `transform` and `opacity` for DOM, one `requestAnimationFrame` loop for a canvas, the budgets of `creative-visuals.md` | rubric item 13 |
| Calm | Slow (a drift cycle of 6 seconds or more), one dominant loop per screen, never on a control, never behind content being read or worked on (tables, forms, charts, long text) | rubric item 13 |

Use the controller in `@workbench/ui-react/motion` instead of writing the observer again:
- `useAmbientLoop(ref, { onStart, onStop, onStill })` for a CSS loop, a video, or a timeline. It pauses and plays the CSS animations and the videos inside the element and sets `data-playing`.
- `useAmbientFrames(ref, draw)` for a canvas. `draw(delta)` runs every frame while the loop plays, with the delta limited; under reduced motion it draws one still frame.
- `useAmbientPlaying(ref)` returns whether the loop plays now, for a component from a UI library that runs its own loop and takes a pause or speed prop (`paused={!playing}`); `references/frontend/ui-resources.md`, Adapting what was taken.
- Outside React: `ambientLoop(element, options)` and `ambientFrames(element, draw)`.

**A video background** (a Blender `loop.py` render, `references/frontend/asset-tools.md`) is an ambient loop too: `<video muted loop playsinline preload="metadata" poster="…" aria-hidden="true">` with a WebM and an MP4 `<source>`, inside a host the controller runs. Never `autoplay`: it hands the loop to the browser (Chromium pauses a muted autoplay video off screen, other browsers may not, and none follows reduced motion), and the layout check fails it in `loops-marked`, `loops-pause`, and `loops-reduced`. Under reduced motion the poster stays.

```tsx
const ref = useRef<HTMLCanvasElement>(null);
useAmbientFrames(ref, (delta) => {
  model.rotation.y += delta * 0.3;
  renderer.render(scene, camera);
});
return <canvas ref={ref} data-cinematic="scene" />;
```

**Entering smoothly.** Because the loop starts before its element shows, scrolling back to it needs no fade: it is already moving. Fade only what appears late. A scene shows its still frame (a render or a poster) first and crossfades to the live canvas in 400 to 600 ms once the model has loaded and the first frame is drawn. A fade on every re-entry flickers when the user scrolls up and down.

## Common mistakes

- A spinner that never ends. Show a skeleton shaped like the content, or a 1 px progress line with `role="status"` and a percentage.
- Staggering a whole table row by row. Reveal the container once.
- Hover effects that shift layout (thicker border). Use an inset ring or a color change.
- A drawer that appears without sliding: check `data-state` and the keyframe class, and check the OS "animation effects" setting before debugging the code.
