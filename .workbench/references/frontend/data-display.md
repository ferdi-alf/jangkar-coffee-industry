---
name: data-display
type: reference
scope: global
version: 0.1.4
status: draft
description: Choosing how data is shown - the display-form matrix by user task and data shape, combinations, entity visual identity, pagination by volume, and card basics, with the choice written in the feature spec.
depends_on: [ui-behavior, composition, detail-composition]
stacks: []
verification: "Every list or block in a feature spec has a 'Bentuk tampilan' row with a form from the matrix and a reason, and the catalog shows one data set in several forms"
components: [data-table, data-panel, stat-card, avatar, entity-list, card-grid, activity-feed, stepper]
---

# Data display

A table is one option, not the default. Pick the form from what the user does with the data and from the shape of the data, then write the choice and its reason in the feature spec (a "Bentuk tampilan" row under "Keputusan kelas C"). Ferdi's examples below show a pattern; they are not templates.

## Display-form matrix

| User task or data shape | Form | ui-react |
| --- | --- | --- |
| Compare many records with the same attributes, bulk actions | Table | `DataTable` |
| Scan people or entities with a visual identity | List with avatar: name, second line, status, actions | `EntityList` |
| Visual content (news, products, events) | Card grid, or cards with the image as the background | `CardGrid`, `MediaCard` |
| Events in time order (activity) | Timeline or activity feed; a table with pagination when it needs filters and an audit trail | `ActivityFeed`, `DataTable` |
| Staged status (process, delivery, approval) | Card with a stepper or a timeline | `Stepper` (steps or segments), or `ActivityFeed` in a nested card |
| Watching a live situation | Summary, live list, and a chart, each in a fixed-height panel | `DataPanel` + `ActivityFeed` + chart |
| Date-based data | Calendar, or a list grouped by day | `ActivityFeed` grouped by day |
| Flow by status | Kanban | - |
| Numbers and trends | Stat cards and charts | `StatCard`, charts |

Combinations are allowed and often the best answer: a compact table whose row opens a `SidePanel` or `BottomSheet` with charts. Contoh, the proctoring log: a table with pagination (student with avatar, current question, answered and open counts, violations); a row opens a panel with the time per question, the average answer time, and the violations with their chart.

## Data that looks small

A little data still feeds several analytic blocks: counts, ratios, trends, rankings, extremes, and averages. List them before deciding a page is "just a table". Contoh: from proctoring events come the time per question, the average answer time, and the violations per student over time.

## Entity visual identity

Every item that stands for an entity with a visual representation shows it, in tables, lists, logs, selects, and details:

| Entity | Shows |
| --- | --- |
| Person (user, student, teacher) | `Avatar`: the uploaded photo, or colored initials |
| File | Its type icon (`FileOption` colors) |
| Product, event, place, organization | A thumbnail or logo |

A row that shows a person by name only is a defect. In a `DataTable` the first column of a person uses `EntityCell` (avatar, name, second line).

## Pagination by volume

Pagination decides how rows load, not how they look: a log can be a feed with a cursor, or a table with numbered pages when it needs filters and an audit trail. A panel that receives live rows keeps its height (`DataPanel`).

| Data | Pattern | Default |
| --- | --- | --- |
| Admin list that needs page jumps and a total | Numbered pages (offset) | 10 per page (10/25/50, at most 100); an entity that keeps growing opens on a filtered view, newest first, 25 per page |
| Very large history (log, transactions, activity) | Date range filter + cursor | The last 50 |
| Feed or list of cards | "Muat lebih banyak" (cursor) | 12 to 20 items |
| Options in a SearchSelect | Server search + limit | 20 results |

## Cards

- A card grid is a full option of the matrix, not an exception for content "that does not fit a table".
- Descriptions clamp with `line-clamp` (2 or 3 lines) and end with "…".
- Images keep a fixed ratio with `object-cover`; the skeleton has the shape of the card.
- Never a colored border on one side of a card.

## Writing the decision

In the feature spec, "Keputusan kelas C" has one "Bentuk tampilan" row per list or block: the form from the matrix and the reason in one line. Contoh: "Bentuk tampilan: siswa per kelas | List dengan avatar | dipindai lewat nama dan foto, ada aksi per siswa".
