---
name: dev-terms
type: reference
scope: global
version: 0.8.1
status: draft
description: Shared vocabulary of Ferdi and the AI - canonical component and pattern names with Ferdi's own names for them, working terms, and the rule for a term nobody has defined yet.
depends_on: [ui-behavior, data-display]
stacks: []
verification: "A short command that uses one of Ferdi's names maps to the canonical component without a question, and an unknown term gets exactly one question with a best guess"
---

# Development terms

The shared vocabulary of Ferdi and the AI, so a short command such as "buat halaman users" or "pakai drawer full" points at a defined pattern. It moved here from `PLAN.md` ("Kosakata pola") so projects receive it through the sync. Domain terms of a project (stage, roster, rombel) live in that project's `docs/domain/glossary.md`.

## Ferdi's names

| Ferdi says | Canonical name |
| --- | --- |
| drawer full, drawer side full | `SideDrawer` (full, the default) |
| drawer tidak full, drawer side tidak full | `SidePanel` |
| drawer bottom, bottom shell | `BottomSheet` |
| modal, dialog | `Dialog` |
| section, susunan horizontal, horizontal group | `SectionRow` |
| bulk, bulk group | a group row of `BulkFieldArray` |
| state kosong, data kosong | `EmptyState` |
| card stat | `StatCard` |
| pophover pada tombol ikon | `Tooltip` |
| animation list | a live list whose new rows enter one by one (`ActivityFeed`, `animate-feed-in`) |
| hero sambutan | `DashboardHero` |
| list dengan avatar | `EntityList` |

## Components and patterns

| Name | Kind | Purpose |
| --- | --- | --- |
| `PasswordInput` | Component | Password with a show and hide toggle, padlock icon |
| `NumericInput` | Component | Number without a spinner, numeric keyboard on phones |
| `MoneyInput` | Component | Amount with thousands separators, integer value |
| `PhoneInput` | Component | Country code (flag and search) and number, 20/80 |
| `SearchSelect` | Component | Select of database records with search and first suggestions; `entity="user"` for people |
| `MultiSelect` | Component | SearchSelect with chips, for tags or several people |
| `FileDropzone` | Component | Drag and drop of files or images, single or bulk |
| `FieldPair` | Layout | Two fields side by side in a set ratio |
| `MediaFieldGroup` | Layout | Square media on the left, as tall as the 2 or 3 fields beside it |
| `TranslatableGroup` | Layout | One container with language tabs |
| `BulkFieldArray` | Component | Repeated rows with errors per group |
| `SectionRow`, `SectionStack` | Layout | A horizontal group whose items share one height; a stacked column inside it |
| `DataPanel` | Container | Panel with a fixed height, inner scroll, and built-in states for data that grows |
| `SideDrawer` | Container | Panel as wide as the content area: rich details, long forms, page-like views with a breadcrumb |
| `SidePanel` | Container | Narrow side drawer for data read top to bottom, like a receipt |
| `DetailDrawer` | Pattern | A drawer that loads its record after it opens, sized by the container table |
| `BottomSheet` | Container | Panel from the bottom, 85% high, at most three sections, never a form |
| `Dialog` | Container | Short forms and confirmations |
| `AppSidebar`, `NavTree`, `Breadcrumbs` | Layout | Brand, navigation, and the trail from one menu config |
| `IconBadge` | Component | Icon on a solid or soft background |
| `StatCard` | Component | A number card with an IconBadge |
| `DashboardHero` | Component | Full-width welcome block that opens a dashboard |
| `DataTable` | Component | Server-side table for comparing records |
| `EntityList`, `EntityCell` | Component | List of people or entities with avatar, name, second line; the same as a table cell |
| `CardGrid`, `MediaCard` | Component | Grid of content cards (cover, stacked, row) |
| `Avatar`, `AvatarStack` | Component | Photo or colored initials; overlapping avatars with "+N" |
| `ActivityFeed` | Component | Timeline of events grouped by day, live rows animate in |
| `EmptyState`, `FilterEmptyState`, `NoAccessState`, `ErrorState`, `Skeleton` | State | The states every block has |
| `ConfirmDialog` | Component | Confirmation of a destructive action |

## Working terms

- **Vertical slice:** one complete feature from migration to UI and tests.
- **Review gate:** a stop that waits for Ferdi's approval.
- **Gap analysis:** checking the supporting needs nobody asked for yet.
- **Visual recipe:** how one visual style looks on top of the same components.
- **Display form:** table, list with avatars, cards, feed, calendar, or kanban, chosen from `references/frontend/data-display.md`.
- **Peta relasi (relation map):** every relation of an entity in the erDiagram, level 1 and the level 2 relations that carry numbers, status, or people, each decided: shown in a U, not shown with a reason, or later in another feature; with how it loads. It replaced the detail blueprint in the feature spec (`templates/feature-spec.md`), and `check-feature-spec` fails a detail view that skips a relation.
- **Pohon UI (UI tree):** page, container, tab, row, and component with IDs (U1, U2, ...), down to registry components and no further (`references/architecture/problem-mapping.md`, section 6).
- **Gelombang tugas (task waves):** the tasks of a feature spec that can run at the same time, in the order of their dependencies, printed by `check-feature-spec --waves`. Tasks of one wave never write the same file.
- **Builder dan utama:** the executor of a task row. `builder` is the `feature-builder` agent (sonnet, effort medium) for a row that names its files, its U, D, or A, and its tests. `utama` is the main session: decisions, main page composition, shared files.
- **Gate log:** `docs/gate-log.md` in a project, one row per gate decision with Ferdi's words and the model and effort of the session.
- **Perintah /wb-* (workflow commands):** `/wb-start`, `/wb-feature`, `/wb-build`, `/wb-check`, `/wb-status`; when to use each is in `docs/commands.md` of the workbench.
- **Dashboard map:** data, question, component, and group per role, written before a dashboard.
- **Polish pass** and **visual QA:** the screenshot review and one round of fixes after a page works, before Ferdi's visual approval.
- **Mode kreatif (creative mode):** the design direction of a landing page or site with 3D, particles, or heavy motion; it sets the pattern of every section and page (`skills/creative-mode/SKILL.md`). Every landing page runs through it, because every landing page is designed; its direction chooses the cinematic layer or modern still, and a motion plan (ADR-0054).
- **Rencana gerak (motion plan):** a direction's page pattern (`none`, `opening`, `transform`, `mixed`, `late`, `episodes`, `full`, or its own) and the motion mode of each section: Diam (`still`), Reguler (`regular`), Interaktif (`interactive`), Sekuens sinematik (`sequence`) (`references/frontend/motion.md`, Motion plan; ADR-0054). For the model `sections`, at least one direction of a gate has no sequence unless Ferdi asked for a cinematic page (ADR-0063 K4).
- **Sekuens sinematik dan timeline bersegmen (cinematic sequence, segmented timeline):** motion that joins sections as a film the reader scrolls, written as segments each with a driver: Gulir (`scrub`), Putar (`play`), Tahan (`hold`), Kancing (`snap`) (`references/frontend/scroll-journey.md`).
- **Kunci scroll (scroll lock):** while a play segment runs, scroll input waits until it has finished; Ferdi's principle, with five safeguards: only during a play segment with a written duration and ceiling, a release that always comes, no visible jump, none under reduced motion, honest scroll outside it (`scroll-journey.md`, The scroll lock principle).
- **Modern diam (modern still):** a landing page family equal to the scene families: plate, subject, type, and unify, with still or regular motion (`references/frontend/cinematic-layer.md`, Modern still; IMG_4983).
- **Strategi warna (color strategy):** `neutral` (a near-neutral ground, the hue as light) or `field` (a saturated or photographic color field, `data-ground="field"`); ink stays neutral in both (ADR-0055).
- **Lapisan sinematik (cinematic layer):** one look a landing page direction may choose (Ferdi, 2026-11-09; a choice, not the default, since 2026-11-15, ADR-0054): a scene (particles, aurora and light, a 3D element, holographic material, terrain, a treated photo or video, product UI in glass), glass over it, one-hue gradients, and section plays, in light or dark (`references/frontend/cinematic-layer.md`). Ferdi's words for it include "landing modern", "landing yang bagus", "seperti getlayers", "glass, aurora, particles, 3D scene, holographic".
- **Loop ambient (ambient loop):** background or complementary motion that may run continuously (Ferdi, 2026-11-09): marked `data-motion="ambient"`, started before it shows, paused off screen and in hidden tabs, still under reduced motion, never on a control or behind content being worked on (`references/frontend/motion.md`, Ambient loops; `@workbench/ui-react/motion`). Ferdi's words: "animasi background", "animasi pelengkap".
- **Ciri dashboard (dashboard signature):** the default character of every dashboard (Ferdi, 2026-11-09): a shell with icon discs, an opening without repeated figures, a bento of varied sizes, mixed widget anatomies, one accent with black, one dark emphasis tile, in any recipe, arranged from the project's own data (`references/frontend/dashboard-signature.md`).
- **Permainan cropping atau clipping (hero):** intentional cropping, object breaks the container, organic or stepped stage, carved corner, sculpted hero silhouette, layered composition (`references/patterns/visual-patterns.md`, Cropping and clipping).
- **Auralis:** a GetLayers template in the workbench reference library: particles that form a hand, then flow into other shapes. In a request ("seperti Auralis") it means the patterns "Single metaphor particle hero" and "Morphing particle states" (`references/patterns/visual-patterns.md`).
- **Soda:** a GetLayers template in the workbench reference library: a 3D soda can that follows the pointer while fruit floats around it. It means the patterns "3D product hero with floating ingredients" and "Choreographed variant switch".
- **Sweep sumber UI (source sweep):** searching the UI libraries (React Bits, Magic UI, Aceternity, Lightswind, shadcn) for every decorative or animated slot before writing one, with `ui-sources.mjs search`, recorded in `docs/design/source-sweep.json` and checked by `ui-sources.mjs check` (`references/frontend/ui-resources.md`).
- **Campuran hero (hero mix):** the sources a hero combines (`references/frontend/asset-tools.md`, Combine): a library background with a generated subject, a generated hero image, a Blender video loop, or a 3D product.
- **Profil selera (taste profile):** `references/frontend/taste-profile.md`, Ferdi's taste as entries with evidence; firm entries come from his words, leaning ones from his references and picks. Ferdi's words: "sesuai selera saya".
- **Contact sheet dan inspeksi:** four views of a Blender model on a light floor, looked at before the model goes on a page; the verdict goes into the model's provenance file and `check-glb.mjs` fails a model without it.
- **Jarak dari referensi (dekat, adaptasi, lepas):** how much a design direction takes from a reference (`references/frontend/design-intelligence.md`).

## A term nobody defined yet

- When a request uses a term that is not in this file, the project glossary, or the code, ask once, with your best guess as the proposed answer, and wait for the confirmation before building on it. Never guess silently, and never ask again about a term that a glossary already has.
- After the confirmation, record it: a domain term in the project's `docs/domain/glossary.md`; one of Ferdi's names for a UI or development pattern in the project's glossary under "Sebutan Ferdi", from where the learning loop lifts it into this file.
