---
name: scroll-journey
type: reference
scope: global
version: 0.3.1
status: draft
description: Cinematic sequences, one motion mode a direction may choose for some boundaries of a page (ADR-0054) - when to use one and when not, the page patterns (none, opening, transform, mixed, late, episodes, full), the segmented timeline whose segments are scrubbed, played, held, or snapped, pacing that does not depend on scroll speed, the scroll lock principle with its five safeguards, subject transformation by match cut in any medium, the motion phrase, the stage, the page score, the handoff catalog, the techniques (GSAP ScrollTrigger, Lenis, a React Three Fiber camera rig, a Blender frame sequence, CSS scroll-driven animations, Lottie, pointer response), tiers, the phone cut, performance, and the data-journey and data-segment marks.
depends_on: [motion, creative-visuals, cinematic-layer, responsive-art-direction, taste-profile, motion-spec, gsap, threejs, motion-design]
stacks: []
verification: "A page whose motion plan has a sequence writes a segmented timeline in docs/design/motion-spec.md with a driver per segment, every play segment has its duration and its lock release, reduced motion shows every end state with no lock, a fast scroll to the end and back leaves every piece of content visible, and outside play segments native scroll stays honest"
---

# Cinematic sequences

Ferdi (2026-11-14): "Scroll bukan sekadar pemicu animasi masuk dan keluar, tetapi menjadi pengendali utama perjalanan visual website." He likes pages where motion joins one section to the next and the reader scrubs a film (taste profile S-31). On 2026-11-15 he set its place: "cinematic scroll merupakan salah satu pendekatan motion design, bukan default untuk seluruh website", and "tidak semua harus particles, cinematic atau yang beranimasi, ada yang tetap terlihat modern tanpa embel embel cinematic scroll" (S-46).

A cinematic sequence is one motion mode (`sequence`) a direction may choose for some boundaries of a page. The motion plan of the direction (`references/frontend/motion.md`, Motion plan) says whether the page has one, how many, and where.

Force (`AGENTS.md`, Using this workbench by model strength):
- **Must, every model:**
  - the segmented timeline as a structure when a sequence exists (S-43);
  - the scroll lock principle and its five safeguards (S-44);
  - the reduced-motion version;
  - content that never depends on watching an animation.
- **Default:** the page patterns, the numbers, the handoff catalog, and the techniques. A strong model invents its own pattern or handoff and writes it in the spec.
- **Guide:** "Steps" below, for a guided model that picks from the catalogs.

## When to use one, and when not

| Use a sequence when | Do not use one when |
| --- | --- |
| The content is a change of state the reader should watch: an assembly, a transformation, a before and after, a process with an order | The content is read closely (pricing, a form, a FAQ, documentation, long text) |
| One subject or idea carries across two or more sections, and the boundary itself tells something | The sections are independent, and a sequence would only join them for show |
| The product has a physical or visual object with a story (hardware, a material, a system of parts) | The brand's motion personality is calm or formal, and a modern still or regular page says it better |
| The direction is one of the gate's cinematic ones | It is the direction of the gate that stays without a sequence (ADR-0054) |
| | App screens, dashboards, forms (`cinematic-layer.md`, Not here) |

A sequence is never a default to reach for because the library is installed. Two sites must not feel the same because they share skills and libraries (S-50).

## Page patterns

Defaults. The direction writes the id in its motion plan and on the page root (`data-motion-plan`, measured from 0.36.0).

| Id | Pattern (Ferdi's letter) | Shape |
| --- | --- | --- |
| `none` | No sequence | Still or regular motion throughout; a modern page without the film |
| `opening` | A | The hero carries into section two; after that an ordinary layout with lighter motion |
| `transform` | B | The sequence continues and the main subject changes into another (Subject transformation, below) |
| `mixed` | C | The hero and section two are joined; section three has its own visual, not the same cast |
| `late` | D | Modern sections first; the sequence starts at section three or later |
| `episodes` | E | Several separate sequences, each with its own visual, subject, and purpose, with ordinary sections between them |
| `full` | - | One stage from start to end, the form of `sandbox/journey-proof`. Right for a product with one object and a story of assembly; not a pattern to reach for first |
| `<own id>` | - | The direction's own, described in its motion plan |

Each sequence has a start (the boundary where it begins), an end (where it lets go), and a cast. The cast may hold more than one subject, and a subject may hand the stage to another. One object moving from the first screen to the last is one possibility, never the main pattern (S-45).

## The segmented timeline

Ferdi: "scroll tidak harus menjadi pengendali setiap frame animasi". His example: the first 80 percent of a sequence follows the scroll until the object reaches its place, and the last 20 percent plays by itself while the labels around the object appear, because "pengguna tidak perlu terus melakukan scroll hanya untuk menunggu seluruh detail visual muncul".

When a sequence exists, it is a list of segments, and each segment has one driver (must as a structure; the numbers are defaults):

| Driver | Istilah | What drives it |
| --- | --- | --- |
| `scrub` | Gulir | The scroll position, with a catch-up delay so the playhead eases after the scroll (about 0.5 to 1 s) |
| `play` | Putar | Time: a fixed duration, triggered when the scroll reaches the segment's threshold or when the section enters. Scroll waits while it runs (The scroll lock principle, below) |
| `hold` | Tahan | Nothing moves; the composition settles before the next segment |
| `snap` | Kancing | A light settle to the nearest label when the scroll rests, never while the reader is scrolling |

Scenarios a sequence can take: scrub then play; play, scrub, play; several scrub parts at different pacing, then play; any of them ending in a hold that lets the composition settle.

Write the segments in `docs/design/motion-spec.md` (`templates/motion-spec.md`, Timeline bersegmen) and mark the element a segment drives with `data-segment="scrub|play|hold|snap"` (measured from 0.36.0).

Contoh (Ferdi's 80/20 example as segments; a product sequence on a workbench page):

| Segment | Range or threshold | Driver | Duration or distance | Lead-in | Lock |
| --- | --- | --- | --- | --- | --- |
| travel | Section top at viewport top, for 120vh | scrub | 120vh, catch-up 0.8 s | The object eases out of its hero pose | No |
| labels | When travel ends | play | 1200 ms | A short settle of the object before the first label | Yes, released at 1200 ms, on a hidden tab, or at 2200 ms |
| rest | After labels | hold | 30vh | - | No |
| settle | When the scroll rests inside rest | snap | 400 ms to the label `rest` | - | No |

### Pacing

Ferdi: "kecepatan penyelesaian animasi tidak boleh sepenuhnya bergantung pada seberapa cepat pengguna menggulir halaman" (S-42). The tools, as defaults:

- **A minimum scroll distance per beat,** about half a viewport height, so one wheel notch (about 100 px) never skips a beat.
- **The catch-up delay of a scrub** (GSAP `scrub: 0.8`), so the playhead eases after a jerky scroll. A delay smooths time only: a fast flick still runs through the frames in that delay. Where a scrub segment must show every state, cap the playhead's speed as well, the way Ferdi's portfolio does with one shared stage clock (Evidence from Ferdi's portfolio, below).
- **A play segment** for anything that must be seen whole: labels drawing on, a transformation, the last step of an assembly.
- **Non-linear mapping.** The scroll distance a segment gets is how a part is made faster or slower: a long distance for the part the reader should study, a short one for a passage.

One correction, made respectfully: a normalized scroll progress (0 to 1 across a sequence) is what a scrub already is. It maps the position to the timeline, so a fast scroll still runs through the frames as fast as the reader scrolls. It is the right playhead for a scrub segment, and pacing comes from the tools above.

## The scroll lock principle

Ferdi (2026-11-15, "ini prinsip!"): when a sequence enters a play segment, scroll waits until it has finished, because "kalau auto mode itu di akhir dan keadannya masih membangun, dan user sengaja scroll cepat maka animasi bisa rusak dan tidak tahu arahnya kemana" (S-44). Must, every model.

While a play segment runs, scroll input waits. Five safeguards sit around the principle, also must:

1. **Only during a play segment, for a written duration with a hard ceiling.** The lock exists only while a play segment runs. Its duration and its hard ceiling are always written in the spec. Defaults (ADR-0054, assumed until Ferdi confirms the numbers):
   - a detail (labels drawing on, a small transformation) stays within about 2 s;
   - building a whole section may take longer, with the reason written in the spec;
   - never beyond about 9 s, the ceiling of Ferdi's own handoff into About.
2. **It always releases:**
   - on completion;
   - when the tab is hidden (`visibilitychange`);
   - by a fallback timeout a little longer than the segment (default: the duration plus about 1 s).

   A lock released by one callback alone is a page that can stay locked forever.
3. **The view never visibly jumps, and the page is never carried for the reader.** The lock keeps the reader at the segment. It never carries them to another section or snaps them to another place. Aligning the scroll position to the segment's own anchor as the lock begins is allowed when it produces no visible movement, as in Ferdi's portfolio, where the stage is sticky and its beat ends exactly at that position (Evidence from Ferdi's portfolio, below).
4. **Reduced motion:** there is no play segment and no lock. The scene is at its end state at once.
5. **Outside play segments, native scroll stays honest:**
   - the scrollbar, the keyboard, the space bar, anchors, and find-in-page work and land where they say;
   - the end state follows the position: a reader who lands past a segment (an anchor, a reload, find-in-page) sees its end state, not its start;
   - the reverse direction is defined in the spec: the segment plays backward, or it cuts to its start state.

How to hold the input: listen to `wheel` and `touchmove` with `{ passive: false }` and call `preventDefault()`; swallow the scrolling keys (arrows, Page Up and Down, Home, End, space) on `keydown`; and clamp the position back on `scroll` for anything that cannot be intercepted (a scrollbar drag, a script). Remove every listener on release. If a wheel smoother or Lenis is running, stop it during the lock, so wheel input queued during the lock does not burst out on release.

Still forbidden:
- locking outside a play segment;
- scrolling the page for the reader;
- a lock without a release;
- a pin with nothing changing, or a pin the reader cannot leave.

Pins stay bounded: about one and a half viewport heights per chapter unless the spec gives a reason.

## Subject transformation

Ferdi: "salah satu card seolah-olah pecah menjadi particle, kemudian particle tersebut berkumpul kembali dan membentuk sebuah komet", particles that become a DNA shape on scroll, and "eksplorasi ini tidak terbatas pada particle" (S-45).

**The match cut is the principle.** At the moment of change the two subjects share something the eye can follow:
- a silhouette (the card's outline is where the particles start);
- a position (the comet forms where the next section's comet will sit);
- a direction of motion (the particles fall the way the next subject enters).

Without that shared thing, a change reads as a cut.

Techniques by medium (defaults; combine them):

| Medium | Technique |
| --- | --- |
| Particles | Sample the target's points from a mesh (its vertices or surface samples), an image (the filled pixels of its alpha or of text drawn on a hidden canvas), or an SVG path, and move each point to its new home. The card to particles to comet, and particles to a DNA helix, are this |
| 3D | Morph targets between two shapes of one mesh; a dissolve or displacement shader; a swap hidden behind a cover moment (a fast turn with motion blur, a flash of light, the camera passing close) |
| Images | A mask or wipe; a displacement crossfade; pixel sorting or a pixel curtain that rebuilds the next image cell by cell |
| Video | A crossfade on a matching frame (the last frame of one shot and the first of the next share the silhouette) |
| Shapes | An SVG path morph between paths with compatible points |
| Combinations | An image dissolving into particles that gather into a 3D form; a shape that becomes the mask of a video |

## The motion phrase

A move has a lead-in, the action, a follow-through, and a settle. The lead-in belongs to the trigger of a segment: anticipation, a speed-up, an ease in, or a blur or a fade that announces the move. Whether a bounce or an overshoot fits comes from the brand's motion personality (`skills/motion-design/SKILL.md`, `references/motion-design.md`, Motion Personality), not from habit. A calm brand settles without overshoot; a playful one may bounce.

## The stage

When a sequence crosses sections, a persistent layer carries it:
- **The stage** is a layer that is fixed, or sticky inside a tall wrapper, and holds the cast. It lives across the sections of the sequence instead of belonging to one.
- **The chapters** are the sections inside the sequence. Each one gives the stage a new state (a pose, a camera, a position, a material, a light, a new subject) and brings its own text and visual form (`visual-composition.md`, From content to form).
- **The handoff** is the boundary between two chapters. Something on the stage ends the chapter before and opens the next. A boundary where everything stops and the next section fades in on its own is a cut.

The stage does not have to be 3D. A cut-out image in layers, a particle field, a light stream, a frame sequence rendered in Blender, or an SVG drawing can carry it (`asset-tools.md`, Media first). A sequence inside one section (a pinned scene, an exploded object) needs no persistent stage.

## The page score

Write the score before building, in `docs/design/motion-spec.md` (`templates/motion-spec.md`, Skor halaman), one row per chapter of each sequence, with its segments in the Timeline bersegmen table:

| Column | What it holds |
| --- | --- |
| Chapter | The section id, the same as its `data-journey-step` |
| Scroll range | Where the chapter starts and ends, in viewport heights or in trigger terms ("top of section at top of viewport, plus 150vh") |
| Stage | What the stage does: subject pose, camera, scale, position, material, light, particle shape, a change of subject |
| Text | When the chapter's text arrives and leaves; text never moves while it is read |
| Handoff | How this chapter ends and the next one begins |
| Compact and still | The phone version of the row and the frame shown under reduced motion |

**One owner per property, across the whole page** (`motion.md`, rule 7). The stage's position, scale, rotation, opacity, and camera are each written by one timeline. Two section components that both animate the stage's `transform` fight on every boundary; the score prevents it.

## Handoff catalog

Defaults: pick what the content asks for, combine two, or invent one and describe it in the score.

| Handoff | What happens | Fits | Compact (phone) | Still |
| --- | --- | --- | --- | --- |
| Travel | The subject moves to its next position and scale while the sections pass under it | One product or object that stays the hero of the sequence | Shorter path, the subject stays centered | The subject placed in each chapter |
| Camera move | The camera dollies, orbits a few degrees, or pushes in to a detail | 3D scenes, architecture, hardware | Fewer, shorter moves | One render per chapter |
| Morph or re-form | Particles or a shape leave one form and gather into the next subject | AI, data, systems, an idea that changes state | Fewer particles, the same forms | The end form of each chapter |
| Mask or wipe by the subject | The subject grows or sweeps across the screen and reveals the next chapter behind it | Strong silhouettes, a product passing the camera | A simple clip reveal | Chapters as they are |
| Curtain | A curtain (pixels, strips, a liquid) closes over one chapter and opens on the next, its surface the same as the next chapter's ground | A change of world between chapters | The same curtain with fewer cells | Chapters as they are |
| Pin and scrub | The section pins while its inner content plays across the scroll, then releases | A sequence, a before and after, an exploded view | A shorter pin, or a swipe list | The final frame |
| Frame sequence | A rendered sequence of the subject plays forward and back with the scroll | Products, materials, anything that must look real | Fewer frames at a smaller size | The poster frame |
| Tint or theme shift | The atmosphere moves to another step of the hue, or from dark to light | Chapters with a different mood | The same shift | One tint per chapter |
| Connective line | A line, a beam, or a light stream draws on and links one chapter to the next | Pipelines, flows, relations, a path through the page | The same line, recomputed | The line fully drawn |
| Exploded view that assembles | The parts of the subject arrive from apart and assemble as the reader scrolls, or the reverse | Hardware, architecture, a product of parts, a system | Fewer parts, a shorter range | The assembled or the exploded frame |

## Techniques

Choose the technique that fits the handoff (the approved motion stack of ADR-0053, `ui-resources.md`, Approved motion stack; a strong model may pick another and say why). Verify the library details in the imported skills, not from memory.

- **GSAP ScrollTrigger timelines** (`skills/gsap/SKILL.md`, `skills/gsap/references/gsap-scrolltrigger.md`; the segmented timeline recipe `skills/gsap/references/gsap-segmented-timeline.md` is added in 0.36.0). A scrub segment is a timeline attached to a trigger with `start`, `end`, and `scrub` (`true` follows the scroll directly, a number such as `0.8` catches up over that many seconds). A play segment is a separate, paused timeline that an `onEnter` (and `onEnterBack` for the reverse) plays, and whose `onComplete` releases the lock. `pin: true` pins the trigger with a spacer (`pinSpacing` defaults to `true`), and you animate the pinned element's children, never the pinned element itself. Do not combine `scrub` and `toggleActions` on one trigger. Create triggers top to bottom (or set `refreshPriority`) and call `ScrollTrigger.refresh()` after fonts, images, or late content change the layout. In React use `useGSAP` with a `scope` (`gsap-react.md`). Build every trigger inside `gsap.matchMedia()` with a reduced-motion condition so the still tier creates none (`gsap-core.md`). `ScrollTrigger.create()` with `onUpdate: (self) => ...` gives `self.progress` for a stage that is not a GSAP tween (a canvas, a camera); `snap` with `labels` gives the snap segment.
- **Smooth scroll with Lenis** (optional, never required). It smooths the wheel and makes a scrubbed scene feel heavier. Its integration with ScrollTrigger is not covered by the imported GSAP references: follow the Lenis README of the pinned version, usually feeding Lenis from the GSAP ticker and calling `ScrollTrigger.update` on its scroll event. Caveats:
  - no Lenis under reduced motion;
  - keyboard, anchor, and find-in-page scrolling keep working;
  - native touch scrolling stays native on phones;
  - the scroll distance stays the document's own;
  - Lenis stops during a scroll lock.
- **A React Three Fiber camera rig on scroll** (`skills/threejs/SKILL.md`, `threejs-react-three-fiber.md`). The scroll writes a progress value into a ref (from a ScrollTrigger `onUpdate`); `useFrame((state, delta) => ...)` eases the camera and the subject toward the keyframes of the current chapter with a delta-based lerp. Never `setState` inside `useFrame`. With `frameloop="demand"`, call `invalidate()` when the progress changes. One fixed canvas behind the sequence serves all its chapters; a canvas per section is a cut.
- **A frame sequence on a canvas.** This is the "video controlled by scroll" Ferdi describes: the subject is rendered in Blender as numbered frames (a turn, an assembly, a camera move), and the scroll progress picks the frame drawn on a canvas. No WebGL at runtime, photoreal light, and the frames are only images. Budget (default): about 60 to 120 frames on desktop and half on phones, WebP or AVIF, the desktop set at most about 4 MB and the phone set about 1.5 MB, the first frame as the poster, the rest loaded after the first paint. The tools:
  1. Render: `blender-model.mjs <template> --sequence <folder>` with `FRAMES`, `MOVE` (`turn`, `push`, `assembly`), `FRAME_SIZE` (or `FRAME_WIDTH` and `FRAME_HEIGHT`), and per move `TURN`, `PUSH_FROM` and `PUSH_TO`, or `EXPLODE` (`asset-tools.md`, Blender). EEVEE renders 24 frames of 640 px in about 9 s on Ferdi's machine.
  2. Pack: `image-tools.mjs frames <folder> --out public/sequences/<name> [--desktop 1280] [--phone 640] [--quality 80] [--alpha 100]` writes the desktop set, the phone set (every other frame), `poster.webp`, and `sequence.json` (count, sizes, file pattern, bytes), and warns above the budget. A transparent render with a soft contact shadow keeps most of its bytes in a noisy alpha channel: `--alpha 60` cut the frames of `sandbox/journey-proof` to about a third (176 KB to 63 KB at 1600 px) with no visible change on the edges, which keeps 72 HD frames inside the budget.
  3. Scrub: `ScrollSequence` of `@workbench/ui-react/motion` draws the frame for a `progress` prop (from a GSAP timeline or `useJourneyProgress`) or for the scroll position of its `wrapper`; the poster is an `<img>` first, the phone set comes by `matchMedia`, and reduced motion shows the poster only.
- **CSS scroll-driven animations** (`animation-timeline: scroll()` or `view()` with `animation-range`): the light tier and the right tool for simple handoffs (a line drawing on, a tint shift, a sticky subject that scales). Guard them with `@supports (animation-timeline: view())`; a browser without support shows the static chapters, which must read on their own. They carry scrub segments only: a play segment needs a script.
- **The segmented timeline of ui-react** (`@workbench/ui-react/motion`, from 0.36.0, no dependencies). `useSegmentedTimeline(ref, segments)` runs the segments of the Timeline bersegmen table on one wrapper: `scrub` with `catchUp` (0.8 s) and `maxRate`, `play` with `duration`, `reverse` (`play-back` or `cut`), and `align`, `hold`, and `snap` with `to`. It writes `--sequence-progress`, `--sequence-length`, `--segment-progress`, `data-segment`, and `data-segment-state` inside `requestAnimationFrame`, locks during a play with the safeguards (the fallback is the lead-in plus the duration plus 1 s, never past `ceilingMs`, 9 s), and lands a segment the reader jumped past at its end state. `lockScroll({ maxMs, onRelease, y })` is the lock alone, for GSAP code; `segmentedTimeline` and `layoutSegments` are the framework-free core.
- **The journey primitives of ui-react** (`@workbench/ui-react/motion`, no dependencies): `JourneyStage` renders the stage with its mark, `JourneyStep` renders a chapter with its mark, and `useJourneyProgress` writes `--journey-progress`, `--chapter-progress`, `--journey-chapter`, and `data-journey-active` inside one `requestAnimationFrame` per scroll, with fixed end values under reduced motion. A simple sequence runs on those variables with CSS alone; a complex one reads the ref or `onUpdate` and hands the value to GSAP (`timeline.progress(value)`) or to a React Three Fiber rig in `useFrame`.
- **Lottie scrubbed by scroll.** A vector animation whose frame follows the scroll progress, for an illustration or a diagram that builds. Set the frame through the player's frame API (for lottie-web, `goToAndStop(frame, true)`), checking the docs of the pinned player version.
- **Pointer response** (tilt toward the pointer, parallax by depth, repulsion of particles) layers on top of the sequence with inertia: smooth the pointer with a lerp of about 0.05 per frame (`creative-visuals.md`, Techniques). The scroll owns the stage's position; the pointer owns a small offset on another property or another wrapper, so they never fight (one owner per property).

## Evidence from Ferdi's portfolio

Read read-only on 2026-11-15 (`C:\Users\User\Desktop\portofolio`); the techniques in the workbench's own words, no code taken.

- **The scroll lock into About** (`hooks/useHandoff.ts`, `components/scroll/PixelCurtain.tsx`, `sections/About.tsx`).
  - The handoff from the hero is a small state machine: idle, the curtain rising, opened, the curtain falling on the way back.
  - From the moment the curtain starts to close until About reports that it has assembled, scroll is locked in both directions. Wheel and touch moves are cancelled on non-passive listeners, the scrolling keys are swallowed, and a scroll listener clamps anything that still moves the page.
  - The portfolio's wheel smoother is held during the lock, so no queued wheel input bursts out when it releases.
  - The release comes from the end of About's assembly timeline, not from a clock, because the assembly's length is measured from the layout. A navigation click releases it early and runs the curtain fast. A hard ceiling of 9 s releases it whatever happens, written as the net for a broken chain of callbacks.
  - The sections are mounted behind the curtain at 95 percent closed, so About is already building when the curtain finishes.
  - Going back, the curtain plays in reverse, and the sections are removed while it is still opaque.
- **Pacing by a speed cap** (`lib/stageClock.ts`, `lib/scrollGovernor.ts`).
  - One shared playhead follows the scroll with a capped speed and acceleration, so the hero's whole film takes at least about 1.6 s however hard the wheel is spun. Its own note says why: a scrub delay smooths time, so one hard flick still eats the whole film inside that delay.
  - A global wheel governor caps the page's own scroll speed and lead. It leaves touch momentum native.
  - A stage whose animation has not finished holds the page at a gate. The gate releases on navigation, and when the wheel keeps pushing the same gate for 2.5 s.
- **Card to particles to comet** (`components/Journey/JourneyIntro.tsx`, `hooks/useJourneyIntro.ts`).
  - The card's outline and its title are drawn on a hidden canvas, and the particles are sampled from the filled pixels, so what breaks apart is that card, still legible for a moment as grains.
  - The phases are fractions of one sticky range: hold, toss, shatter, fall, form, wait.
  - While forming, every particle is pulled in polar coordinates toward the comet. Its radius shrinks faster as it nears, and its angle turns, so the paths are tightening spirals. A particle fades as it lands, and the comet's core grows with the count that has arrived.
  - Every frame is a pure function of the playhead, so scrolling back redraws the same frames.
  - The page is held at the end of the range until the comet is whole. The real comet at the top of the next section then takes over at the same spot: a match cut by position.
- **Pixel curtain** (`components/PixelSwap.tsx`).
  - A grid of at most 220 cells, each a window onto a copy of the incoming content, revealed in a pattern (bottom to top, center, spiral).
  - Its speed can change while it runs, and it announces "nearly closed" before it finishes.
  - The curtain's surface and About's ground are one component, so the seam cannot show: a match cut by identity.
- **Logo flight** (`components/LogoFlight.tsx`).
  - The loader's logo and the navigation's logo are both measured (FLIP), and a third element owned by neither flies between them in about 1 s, its corner radius morphing from one to the other.
  - It waits for two calm frames (at most 600 ms) before take-off, so a busy first second does not stutter it.
- **Project flight** (`components/ProjectFlight.tsx`).
  - Five project images are cut into vertical strips set on a cylinder in 3D, and they fly around the globe.
  - The film is built only after every image has loaded, so no empty strips ever fly.

The lock in the portfolio lasts about 6 s (the curtain and About's assembly) under a hard ceiling of 9 s, and it aligns the page to the handoff position before locking, invisibly, because the stage is sticky and its scale beat ends exactly there. Both are inside the safeguards: building a whole section may take longer than a detail's 2 s when the spec says why and names the ceiling (safeguard 1), and an alignment to the segment's own anchor that nobody can see is not a jump (safeguard 3).

## Tiers

The tiers of `motion.md` and `creative-visuals.md`, applied to a sequence:

| Tier | The sequence shows |
| --- | --- |
| full | The score as written: stage, segments, pointer response |
| compact (the quality tier of the device, `creative-visuals.md`, Quality by capability; the phone layout follows width) | The same chapters, segments, and handoffs with shorter ranges and lighter techniques: transforms, CSS scroll-driven animations, a smaller frame sequence, baked frames instead of real-time 3D; no pointer response |
| still (`prefers-reduced-motion: reduce`, or no WebGL) | Static chapters: each shows the end state of its segments as an image or a still frame, there is no play segment and no lock, and every piece of content is visible without scrolling through an animation (must) |

## The phone cut

The sequence keeps its beats on the phone with shorter ranges (`responsive-art-direction.md`, Motion follows the layers). The stage stays centered (S-36) and usually sits behind the text as `over` or `background` (`responsive-art-direction.md`, 2. Placement decisions); its labels stay in the figure's own coordinate box. A pin on the phone is shorter, and a chapter that only worked through a wide pin becomes a swipe list or a short sequence, never a cut to nothing. The lock holds touch moves the same way; touch momentum outside a play segment stays native.

## Performance and loading

- Poster first: the stage's first frame is an image with its final size and is the LCP candidate, never the canvas (`creative-visuals.md`, Performance targets).
- Load the stage's code and its heavy assets after the first paint, and the assets of later chapters when the reader comes near them. Preload what a handoff or a play segment needs before it starts, so the first morph or frame swap does not stutter and a locked segment never waits on the network.
- The budgets of `creative-visuals.md` hold: frame rate, pixel ratio, creative code size, and zero layout shift. A scrubbed scene animates `transform` and `opacity` in the DOM and keeps one `requestAnimationFrame` loop for a canvas.
- The stage pauses its ambient life off screen and in hidden tabs (`motion.md`, Ambient loops); its scroll state is derived from the scroll position, so it is correct again the moment it resumes.

## Contract marks

The marks exist only on a page whose motion plan has a sequence. The layout check (`skills/visual-qa/scripts/check-layout.mjs`) measures them from 0.36.0:

- **`journey-stage`** measures only pages that declare a sequence (a `data-motion-plan` other than `none`, or a section with `data-motion-mode="sequence"`). It scrolls into every chapter and fails when a sequence that crosses sections has no stage, has fewer than two chapters, or has a stage in view in fewer than two chapters.
- **`fast-scroll-settles`** scrolls a fresh page to the end and back with real wheel input (three viewport heights every 50 ms), at each measured width, on a landing page that has a sequence. The budget is 5 s plus 9 s for each play segment (counted by `data-segment-id`), the lock ceiling of ADR-0054; `data-sequence-locked="true"` on the timeline root marks a held scroll, which the check waits out. It fails when the end is not reached inside the budget, when a segment that carries `data-segment-state` is not `end` at the end of the page, when a section keeps more than 20% of its text unseen on the way back up (in view at opacity 0.5 or more), or when the top is not reached again. On a page that declares no motion plan the same failure is a warning. A segment without `data-segment-state` is judged by the visibility of its content only.

A page without a sequence carries none of these marks and is not measured by them.

| Mark | On | Means |
| --- | --- | --- |
| `data-journey="stage"` | The persistent layer of a sequence that crosses sections | It holds the cast that lives across chapters; it stays in view across at least two chapters |
| `data-journey-step="<chapter id>"` | Each chapter's section | The chapter id of the page score |
| `data-segment="scrub\|play\|hold\|snap"` | The element a segment drives | The segment's driver, as in the Timeline bersegmen table |
| `data-segment-state="start\|running\|end"` | The same element | Where the segment is now. The `@workbench/ui-react` timeline writes it; a hand-written sequence writes it itself, so `fast-scroll-settles` can judge it by state as well as by visibility |

Keep `data-cinematic="scene"` on the hero's scene: when the stage is the scene, the element carries both marks.

## Steps

1. Read the motion plan of the direction (`motion.md`, Motion plan): which boundaries have a sequence, and which pattern.
2. Read the content plan and give each section its visual form (`visual-composition.md`, From content to form).
3. Name the cast of each sequence, its start and its end, and why each subject belongs to the product's story (S-35). Where one subject becomes another, name the match cut.
4. Write the page score and the segmented timeline: a driver per segment, its range or duration, its lead-in, its lock and release, what a fast scroll and the reverse do, and its reduced-motion state. Check one owner per property.
5. Pick a technique per handoff and per segment from the list above and note it in the score.
6. Write the compact and the still column of every row.
7. Build the still chapters first, then the compact sequence, then the full one (`skills/creative-mode/SKILL.md`, step 5).
8. Scroll the page at 1440 px and 390 px, slowly and fast, forward and back: every play segment finishes and releases, a fast flick never leaves a half-built state, and reduced motion and the keyboard work.

## Common mistakes

- A sequence on every page because the stack is installed; every direction of a `sections` gate cinematic when Ferdi did not ask for a cinematic page (ADR-0063 K4).
- One object carried from the first screen to the last when the content asked for separate episodes or a change of subject.
- A pure scrub where a part must be seen whole: a fast scroll skips the labels or the last step of the assembly.
- A play segment the reader can scroll through, so the state being built breaks.
- A lock with one way out, or a lock outside a play segment, or a lock that scrolls the page for the reader.
- A play segment that still runs under reduced motion.
- A reader who lands past a segment (an anchor, a reload) and sees its start state.
- Entrance animations per section called a sequence: each section fades up on its own and nothing crosses a boundary.
- A stage that covers text without a calm area, a fade, or a scrim (`responsive-art-direction.md`, Rules that keep a layered phone readable).
- Two timelines writing the same property of the stage; a canvas per section, each with its own scene.
- A sequence that only exists on desktop, with the phone falling back to a plain stack.
- Content that is only reachable by watching an animation.
