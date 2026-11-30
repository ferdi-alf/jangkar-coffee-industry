---
name: problem-mapping
type: reference
scope: global
version: 0.1.0
status: draft
description: How a planner maps a problem before solving it - the level of the question, facets before options, five kinds of relation and where each is written, the representation each need takes, five knowledge states mapped to existing workbench markers, and when decomposition stops; for the steps that write requirements, designs, feature specs, and plans, never for an agent that builds one task.
depends_on: [engineering-principles, detail-composition, component-mapping]
stacks: []
verification: "A feature spec planned with this reference decides every relation of its entity, its UI tree stops at registry components or named new ones, every open item carries a knowledge state marker, and check-feature-spec passes"
---

# Problem mapping

Ferdi (2026-11-09): before solving a problem, find where it sits, what it is made of, and how its parts relate. The workbench already does this for design: ADR-0019 splits visual style, layout pattern, and visual treatment, and the Zwicky box in `skills/design-direction/SKILL.md` combines facets instead of picking one. This reference applies the same habit to requirements, data, UI structure, and work plans.

## Who reads it

| Reader | When |
| --- | --- |
| `skills/orchestration/SKILL.md` | Step 1, to place the request at its level |
| `skills/write-prd/SKILL.md` | Drafting features |
| `skills/system-design/SKILL.md` | The data model and its relations |
| `skills/feature-gap-analysis/SKILL.md` | The relation map, the UI tree, and the task plan of a feature spec |

The `feature-builder` agent and the reviewers never read it. A builder gets one task row and its handoff contract; the mapping is done before it starts. A single small change skips it as well (orchestration, "When to use").

## 1. Level first

Name the level of the question before answering it. The level is set by what is being decided, not by how big the problem looks.

| Level | The question decides | Example |
| --- | --- | --- |
| Product | What the product is and for whom | Own brand, or a platform for other sellers |
| Domain | Entities, rules, lifecycles | What a deposit is and when it is final |
| Feature | One behavior for a set of roles (F-xx) | Teachers record attendance |
| Page or flow | Where the feature lives and how a user moves | A list, then a detail drawer |
| Container | How one view holds its content | A full `SideDrawer` with tabs, a `SidePanel`, a page |
| Block | One group of related information | Activity timeline, login sessions |
| Component | One piece of UI with props | `StatCard`, `Badge` |

- Answer at the level of the question. "Which table component" is not answered by redesigning the page, and a missing filter is not answered with a new page.
- An answer that depends on an undecided higher level is a blocking unknown (orchestration, step 2). Ask for the higher level; never guess it to keep moving. Example: the tabs of a user detail depend on which relations each role may see, which the PRD and the permission matrix decide.
- A request that mixes levels ("rapikan dashboard, buat lebih modern, optimalkan query") becomes one task per level (orchestration, step 3).

## 2. Facets before options

Before presenting options as a choice, check whether they sit on the same facet. Options on different facets combine; only options on one facet compete.

- Bento (layout pattern) and claymorphism (visual treatment) are two facets. A page has both (ADR-0019).
- "Own brand" and "a platform for partners" mix three facets: who owns the platform, who owns the brand, and who produces. Separate them, then choose per facet.
- A PRD feature row never mixes facets. "Dashboard" is a page, "bento" is a layout, "export PDF" is a feature.

When the facets are known, write them as columns and the options as cells (a Zwicky box), then rule out the combinations that conflict.

## 3. Five kinds of relation

Two things that look related are not always parent and child. Name the kind and write it where the workbench expects it.

| Relation | Means | Where it is written |
| --- | --- | --- |
| is-a | A kind of | Glossary types, lifecycle states |
| part-of | A piece of | The UI tree (page, container, tab, row, component); the parts of an entity |
| depends-on | Needs the other before it can exist or run | `depends_on` of assets, the stage map, "Bergantung pada" in the task plan, foreign keys in the erDiagram |
| compatible-with | Can be used together | Recipe and treatment tables, the Zwicky box |
| excludes | Only one at a time, in a stated condition | A class B or C decision with its options (ADR, "Keputusan kelas C") |

Do not force every relation into one tree. Keep the ownership tree (part-of) apart from the links that cross it (depends-on, compatible-with).

## 4. One representation per need

| Need | Representation | Workbench artifact |
| --- | --- | --- |
| Categories and their levels | Tree | Glossary, navigation map, the UI tree |
| Entities and how they relate | Graph | The erDiagram in `docs/02-system-design.md` |
| What must happen first | DAG | The stage map; the task plan and its waves |
| Several independent dimensions | Matrix | Zwicky box, role × permission matrix, blocks per role |
| Options and consequences | Decision table | ADR, "Keputusan kelas C" |
| What a view shows and where it comes from | Tables joined by IDs | The relation map, data projections, endpoints of a feature spec |

## 5. Knowledge states

Every claim in a planning artifact is in one of five states. The workbench already has a marker for each; use the marker, not a new word.

| State | Means | Marker |
| --- | --- | --- |
| Known | Has a source | The source is cited: an answered Q-xxx, a rule R-xxx, code at `file:line`, the database |
| Assumed | Chosen without a source, may change | `asumsi` on a rule or role; an ADR with status `assumed` |
| Unknown | Missing and needed | An open Q-xxx; a level 3 item under "Butuh konfirmasi" |
| Decided | Chosen by the person who owns the decision | An ADR with status `accepted`; a row in `docs/gate-log.md` |
| Validated | Shown to hold | A green test (V1, V2, ...) or a passing check, with its command |

An assumed item is never written as known. A decided item that later fails validation goes back to Ferdi with the evidence.

## 6. When decomposition stops

Break a feature down until every leaf of the UI tree and every task meets all five:

1. One responsibility, named in one line.
2. Its data has a source: a data projection (D1, D2, ...) or "tanpa data".
3. It is a component from the registry (`docs/design/component-mapping.md`, `packages/ui-react`) or a new component with its props named.
4. Its acceptance criterion can be tested: a K row with a V row.
5. A builder could make it from its task row without guessing.

Stop there. Going below a registry component (its padding, its inner markup) repeats that component's own spec. A leaf that fails one of the five is split again or becomes a question.

Depth follows risk and novelty, not habit. A list page built from registry components stops at the row; a detail with seven relations goes down to the blocks inside each tab.

## Common mistakes

- Choosing between options from different facets (bento or claymorphism) instead of combining them.
- Answering at the wrong level: a component fix for a page problem, a new page for a missing filter.
- A detail view planned from the two relations that came to mind instead of the erDiagram. `check-feature-spec` fails it on `relations-complete`.
- Every relation drawn as parent and child, so a dependency hides inside the UI tree.
- An assumption written as a fact, or a decision with no record of who made it.
- Decomposing past the registry, or stopping above it while the builder still has to guess.
- Giving this reference to a builder, which then plans again instead of building its row.
