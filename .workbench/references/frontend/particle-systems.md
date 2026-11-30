---
name: particle-systems
type: reference
scope: global
version: 0.1.2
status: draft
description: The design vocabulary of particle systems (ADR-0056) - the principle that particles are a direction's choice and stay alive, role and placement, anchor, motion layers per motion mode, life cycle with its transitions and instance strategy, form families with proportions and counts per quality tier, light and color on dark and light grounds, the parameters a component exposes, morph between forms, and where a direction writes it all down.
depends_on: [motion, scroll-journey, cinematic-layer, creative-visuals, taste-profile, motion-spec]
stacks: []
verification: "A direction that uses particles states, per system, its role, anchor, motion layers, and life cycle in the particle table of docs/design/motion-spec.md; every system has a poster frame; a system that stays in one place moves when nothing touches it, stops off screen, and shows its still frame under reduced motion"
---

# Particle systems

The design side of particles: what a system is for, where it sits, what moves it, how long it lives, and what forms it takes. The motion plan, the page score, the segmented timeline, and the quality tier keep their own references; this one writes only how they apply to particles. The generator kit (`skills/threejs/scripts/particle-forms.mjs`) and the code-level build recipe (`skills/threejs/references/particle-forms.md`) build what this file designs. The patterns come from the reference library (New Era, Particle Forms, Auralis, the GetLayers 3D scenes, Dantora): patterns only, never their art or code (S-50).

## 1. The principle

Must, every model (ADR-0056, taste profile S-51):

- **A choice, never a default.** Particles are a signature of how the workbench designs, and a direction's choice: not required, not in every project, never added because the library is installed.
- **Not always cinematic, not always A to B.** A particle system may be a form that stays in one place as an identity (a sphere, a helix, a ring).
- **A system that stays in one place stays alive.** Every point moves when nothing touches it: it flows along its line or drifts on its own. Exceptions: under reduced motion the system is a still image, and motion stops off screen (`motion.md`, Ambient loops).
- **A direction that uses particles states, per system,** its role, its anchor, its motion layers, and its life cycle (sections 2 to 5), in the particle table of the motion spec (section 10).
- **When not to use particles:** content read closely (pricing, a form, a FAQ, long text), app screens, dashboards, and forms (`cinematic-layer.md`, Not here); a brand whose motion personality is calm, where a modern still page says it better; a story with no shape the particles can mean (`scroll-journey.md`, When to use one, and when not). A page without particles is a designed page, not a reduced one.

## 2. Role and placement

| Placement | What it is | Role word (`ui-resources.md`) | Share and density | Risk |
| --- | --- | --- | --- | --- |
| Page background | A field behind the whole page | Atmosphere | Low density, low contrast, the quietest layer | Cost on every screen; pause off screen; never behind a work area |
| Section background | A field behind one section, mounted with it | Atmosphere | The section's width and height; a dim lattice or a slow drift | Text on top keeps 4.5:1 on the busiest part |
| Main object | The hero's subject: a sphere, a helix, a hand | Focus | 20 to 60% of the width (section 6); the densest system of the page | One per screen; the reading group stays clear of its bright part |
| Supporting element | A smaller form beside a subject (a ring, a halo, a stream) | Focus, second to the subject | Under a third of the subject's size | Competes with the subject: at most one |
| Foreground layer | Points over content (dust, sparks, a trail) | Texture | Sparse, small, 1 to 2 px | Over text it keeps 4.5:1; never over a control; no flashing |
| Embedded in a component | Points inside a card, a button, or a chart (a halftone, a data swarm) | Texture or focus | The component's box | Clipped to the box; cost multiplies with each instance |
| Transition between sections | Points that carry one section into the next (break up, gather) | Transition | Only while the boundary plays | Always has an end state and a lock rule (`scroll-journey.md`, The scroll lock principle) |

## 3. Anchor

What the system is fixed to decides what it does when the page moves.

| Anchor | Fixed to | On scroll | On resize | Typical role |
| --- | --- | --- | --- | --- |
| Screen | The viewport (`position: fixed`) | Stays; the page passes over it, so it is a stage | Re-fit to the viewport | Page background, persistent system |
| Section | One section's box | Leaves with its section | Re-fit to the box | Section background, main object |
| Container | A card, a button, or a chart | Moves with it | Follows the container | Embedded in a component |
| Object | A product or subject it wraps or follows | Follows the object's own motion | Re-fit to the object | Supporting element, a silhouette sampled from the product |
| Pointer | The cursor or the touch point | Unchanged | Unchanged | Trail, flare, the part of a form that parts |
| 3D space | A scene with a camera | The camera moves (a rig on scroll), the points do not | The camera's field of view adjusts | Main object that the reader travels around |

## 4. Motion layers

| Layer | What it is | Driver |
| --- | --- | --- |
| Idle life | Always on: flow, drift, breathing, slow turn (the principle) | Time, paused off screen |
| Scroll-following | The form, the camera, or the tint follows the scroll | `scrub` segment |
| Scroll-triggered | An entrance or a change that plays once | `play` segment or a trigger |
| Interaction | The pointer parts, attracts, or flares the points; a drag turns the form | Pointer, touch, hover |
| State | A UI state changes the system (loading, success, an error) | A state of the UI |
| Data | The form or density follows a value | A number from the product |

**One owner per property** (`motion.md`, rule 7; `scroll-journey.md`, The page score). Position, color, size, and opacity are each written by one layer at a time. Layers add up only where they own different properties: idle life owns a small per-point offset, the scroll owns the form's progress and the camera, the pointer owns a displacement near the cursor, state owns the tint. When a layer hands a property to another (a scrubbed morph ends and idle takes over the drift), the hand-off is written.

| Motion mode (`motion.md`, Motion plan) | Layers the section may hold |
| --- | --- |
| `still` | Only the poster frame; a live system makes the section at least `regular` |
| `regular` | Idle life, one entrance, state; never a scrubbed sequence |
| `interactive` | Idle life, interaction, state, data, an entrance |
| `sequence` | All of them: scroll-following and scroll-triggered as segments of the timeline; idle life continues in `hold` segments, on the properties the segment does not own |

## 5. Life cycle

| Cycle | What it is | Written where |
| --- | --- | --- |
| Standalone | One place, one form, one identity | The particle table |
| Section-owned | Mounted with its section, paused when it leaves | The particle table |
| Persistent | One system that lives across sections; its state per section | The page score (`scroll-journey.md`, The stage; The page score) |
| Narrative | A persistent system whose changes tell the story | A sequence in the motion plan |

Transitions between the states of a system (the match cut of `scroll-journey.md`, Subject transformation, applies: the two states share a silhouette, a position, or a direction):

| Transition | What happens | Fits |
| --- | --- | --- |
| Role change | Background becomes the main object, or the reverse | A system that opens a page as atmosphere and then becomes the subject |
| Move | The system changes position while the sections pass | One object that stays the hero |
| Scale | It grows to fill a section or shrinks to a detail | A reveal of the idea, then the proof |
| Depth | Points move toward or away from the camera | Entering a scene, leaving one |
| Morph | Each point goes to its place in another form (section 9) | A story that changes state |
| Disperse and assemble | The form breaks into points that gather into another subject | A card breaking into a comet |
| Split and merge | One form separates into two, or two join | A before and after |
| Exit and re-enter | It leaves the screen, returns in a later section | A recurring motif |
| Hand-off to another subject | The points end and a 3D object, an image, or a shape takes the stage | Particles that become the product |

| Instance strategy | Cost | Use |
| --- | --- | --- |
| One persistent instance | One WebGL context, the least memory; every section's state is in the score and one owner writes each property | A narrative system across sections |
| Separate instances per section | A context and a buffer per instance; each pauses and unmounts with its section; a hand-off hides the swap | Independent sections that happen to share a look |
| A combination | One persistent system for the sequence, separate small ones for the sections outside it | A page with one episode and ordinary sections around it |

Several live canvases at once cost more than the sum of their parts: only the system in view runs, and a covered or hidden one does no work (`creative-visuals.md`, Quality by capability).

## 6. Forms

The kit (`skills/threejs/scripts/particle-forms.mjs`) has a preset for each of these forms (the membrane, the web, the summit, and the valley included). Contoh proportions, read from desktop preview frames of about 1160 by 830 (the notes of the library, and the frames where a note gave none), and recipes inferred from pictures: the numbers are defaults. Counts are contoh ranges per quality tier (`full`, `compact`; the `still` tier shows the poster). The tool's own 250,000 points is a generator setting, not a page budget.

| Form | Structure and proportions | Distribution and contoh count (full / compact) | Idle life and pointer response | Suits |
| --- | --- | --- | --- | --- |
| Sphere or orb | A hollow shell about 44% of the width and 63% of the height, centered; the surface lumpy by noise of about 5% of the radius; the rim brightest (edge-on) | A Fibonacci lattice on the shell, fine grain; 15,000 to 30,000 / 6,000 to 12,000 | Breathes (radius plus or minus 3% over 6 s or more), the noise drifts; parts at the pointer | AI, audio, a calm identity |
| Ring | A band about 6% of the diameter, the diameter about 75% of the height, hollow center left black, ragged edge | Points scattered across the band's section with a Gaussian jitter; 8,000 to 20,000 / 4,000 to 8,000 | Slow turn, the band shimmers; flares and sheds points where the cursor touches | Energy, a portal, a focus frame |
| Double helix | Two strands 180 degrees apart on one vertical axis, about 20% of the width, cropped by the top and bottom edges; about two and a half visible turns, so one turn is about 40% of the visible height; rungs of short point rows at regular steps; the column leans a little and its width varies | A Gaussian scatter around each strand, a sparse halo, denser at crossings and rungs; 20,000 to 40,000 / 8,000 to 15,000; the near strand larger and brighter | Slow turn about the axis, points flow along the strands; parts at the pointer like ink in water | Health, science, biotech |
| Funnel and hourglass | Stacked rings on a concave curve, `r = r_top * (1 - y)^1.6`: about 87% of the width at the top, closing to a tip at the horizontal middle; ring spacing from about 25 px to 6 px at the tip; a waist: two funnels meeting at a bright dash about 5% of the width, at about 48% of the height | A lattice: evenly spaced points on each ring (about 12 px apart at the top); 10,000 to 20,000 / 5,000 to 8,000 | The two funnels counter-rotate; the waist glows; the lattice shears slowly | Space, AI, an opening chapter |
| Strand forms | A torus knot of eight to ten braided strands fitting a circle of about 85% of the height, a sparse shell as the boundary (one point per about 20 px); the web has its own row | Streams with short trails along each curve (a torus knot curve); 30,000 to 60,000 / 12,000 to 25,000 | Points flow along the strands, the crossings travel as the form turns | Routes, networks, signals |
| Cosmic web | In 3D inside a flattened ball (depth about half the width): 14 to 22 cluster centers kept apart (a few large, most small), each a Gaussian blob; thin filaments, each with a slight sag, join every cluster to its two or three nearest neighbors; a faint dust through the whole volume. A denser web has 40 to 60 smaller clusters | Clusters about 45%, filaments about 45%, dust about 10%; cores brightest and largest, filaments thinner, dust smallest; 20,000 to 50,000 / 8,000 to 20,000; color runs from the core to the filament | Slow turn so the filaments cross; the cores pulse and the light runs along the filaments; parts at the pointer | Networks, galaxies, a connected ecosystem |
| Fractal tree or neuron | About 43% of the width and 83% of the height, centered a little left: a root fan about 18% of the height, a braided trunk about 62% with two orbs at a third and two thirds, a canopy that splits again and again, tips curling out | Branching with a falling count per level, the roots densest; 40,000 to 80,000 / 15,000 to 30,000 | Light travels up the trunk; the orbs pulse; the braid turns slowly | Growth, nervous systems, knowledge |
| Membrane with holes and filaments | A lobed lattice filling about 78% of the width and 90% of the height with four dark holes around two nested rings; hair filaments reaching a quarter of the body beyond the edge, a few ending in a node | Density only where the membrane is, the holes empty; 60,000 to 120,000 / 20,000 to 40,000; about a dozen bright orbs | Slow turn, filaments sway, the orbs pulse | An abstract organism for AI or music |
| Surface forms | Hills: the horizon at about 43% of the height, rows of points in perspective across the lower 55%, spacing growing toward the viewer, relief about 5% of the height, the upper half empty haze. A ridge or summit: a line grid raised by one or two broad peaks. A ribbed valley: parallel ribs of points over a landscape | A grid of 60 to 100 rows by 120 to 200 columns, or lines; 8,000 to 20,000 / 3,000 to 8,000 | Waves roll along one axis; a ripple under the pointer (radius about 150 to 250 px, fading over about 1.2 s) | Travel, outdoor, growth, a quiet studio |
| Shape from an image, an SVG, or a 3D model | The filled pixels of an alpha mask, of text drawn on a hidden canvas, an SVG path, or the surface of a mesh (`creative-visuals.md`, When there is no 3D model) | Samples at the target count, density by the mask's value; 10,000 to 30,000 / 4,000 to 10,000 | Points settle toward the silhouette and drift around their slot; the pointer pushes them away and they return | A product's silhouette, a logo, a hand |

A tall narrow form (the helix, the tree) leaves room for a column of text beside it; a round form centers on the stage. Fill the stage to its edge and the form disappears: leave black around it (the holes of a membrane are part of its form).

## 7. Light and color

On a dark ground:
- **Additive blending:** overlapping points sum toward white, so crossings, rungs, and the waist glow with no blur pass.
- **Color along one axis:** the first color at the core, the second at the periphery (by radius); or by height for a tall form, or from top to tip for a funnel. Two hues plus white need no third.
- **Depth by size and brightness:** the near strand is larger and brighter than the far one, with no blur.
- **Edge-on brightness:** only the surface is drawn, so the silhouette is brightest; do not light the inside.
- **Glow:** a short halo of a few px, never a bloom over the stage; volumetric light from one side (the Auralis rays) is a soft gradient layer behind the points.

On a light ground (`cinematic-layer.md`, Hero families, light version): the ink version. A near-white ground (OKLCH lightness 0.96 or more), points darker than the ground (lightness about 0.35 to 0.55 in a deep step of the hue), drawn with normal blending, since additive light vanishes on white; ink in water, plumes that part at the pointer.

Both follow the color strategy (`cinematic-layer.md`, Color): the hue lives in the light and the points, the ink of the text stays neutral (S-33), and a field ground declares itself. The points take the palette's one dominant hue and at most two more that sit with it (visual 1); the cool-to-warm ring and the gold-and-violet web of the library are adapted to the palette, never copied.

## 8. Parameters

A particle component exposes a small set as props (the Particle Forms tool shows that nothing else is needed). Defaults are contoh.

| Prop | Default (contoh) | Owner |
| --- | --- | --- |
| `count` | The form's count of section 6 | The quality tier (`useQualityTier` of `@workbench/ui-react/motion`: a ceiling per tier; a fixed count is a defect, `creative-visuals.md`, Quality by capability) |
| `pointSize` | 1.5 to 2 px, scaled by the pixel ratio | The form; capped by the tier's pixel ratio |
| `speed` | 0.45 of a base rate; 0 under reduced motion | The direction's motion personality |
| `colorA`, `colorB` | The palette's core and periphery hues | The palette |
| `glow` | 0.75 (a short halo) | The direction; the tier lowers or bakes it |
| `autoRotate` | On: it is idle life | The direction; off only with another idle motion |

The tier also owns pointer response (off on `compact` and touch) and the count of live systems.

## 9. Morph

The design side only; the build is the kit's (`skills/threejs/references/particle-forms.md`, section 6). Forms that morph share one point count and one point order, so each point keeps its identity from form to form. The order of the forms follows the story (a film may run a point of light, a funnel, a helix, a galaxy; Auralis runs a hand, a trace, a field), and there are never more forms than chapters. The tint may change per chapter within one hue family. A calm chapter may be a lattice and a lit one a scatter of the same points. A morph is a `scrub` or `play` segment of the segmented timeline with a written end state (`scroll-journey.md`, The segmented timeline), joined by a match cut (Subject transformation; `creative-visuals.md`, Techniques from the creative references: Morphing particle states). A morph never hides the text being read.

## 10. Written down

- **The particle table** of `templates/motion-spec.md` (Sistem partikel), one row per system: role and placement, anchor, motion layers with the owner of each property, life cycle and its state per section, form and counts per tier, and the still. A direction without particles writes "Tidak memakai partikel".
- **The page score** for a persistent system: one row per chapter with the system's state in the Stage column.
- **The still:** every system has a poster frame (a rendered frame or an SVG of the same composition), shown under reduced motion, at the first paint, and on the `still` quality tier. The poster is the LCP element, never the canvas.

## 11. Checklist

- [ ] The direction chose particles for a reason from the content (must).
- [ ] Each system states role, anchor, motion layers, life cycle (must).
- [ ] A system that stays in one place moves when idle (must).
- [ ] Reduced motion shows the poster; motion stops off screen (must).
- [ ] One owner per property, and each hand-off is written.
- [ ] The count follows the quality tier; the canvas is `aria-hidden`; every word is in the DOM.
- [ ] Text over points keeps 4.5:1; points never sit over a control.

Force: section 1 and the must lines of the checklist hold for every model; sections 2 to 9 are defaults, and a strong model may depart from them with the reason in the spec or at the gate; a guided model follows the tables.
