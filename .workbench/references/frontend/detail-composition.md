---
name: detail-composition
type: reference
scope: global
version: 0.2.0
status: draft
description: Laying out the detail of an entity with many relations - drawer or page, the order of identity, stats, grouped panels, and member tables, a block per data shape (info, related list, trend chart, threshold badge, file row, pending items, device sessions), loading per block, and how the layout adapts when a role sees fewer blocks.
depends_on: [role-scoped-data, composition, ui-behavior, navigation-and-loading]
stacks: []
verification: "A detail view built with this reference shows identity first, uses only blocks backed by real data, loads and fails per block, and keeps a balanced layout for the role that sees the fewest blocks"
---

# Detail composition

How to arrange the blocks a role may see (`references/backend/role-scoped-data.md`) into a detail that helps someone decide or act. The goal is meaning, not a count of components: every block answers a question the user of that role asks about this record.

## Drawer or page

| Use | When |
| --- | --- |
| Detail drawer (`DetailDrawer` in a full `SideDrawer`, or a `SidePanel` for data read top to bottom like a receipt) | A look from a table: identity, status, summaries, the main actions. The list stays behind it. The open record lives in component state (`useDetailState`), never in the address bar unless the spec asks for shareable links (ADR-0026). Size: `md` for a short summary, `lg` for a medium detail, `full` (up to the sidebar edge) when the detail has tables, charts, or several relation blocks |
| Detail page | The entity is a workspace: many relations, its own tables, actions on related records (a class, a project, a branch) |
| Drawer with "Buka halaman" | Both: the drawer for the quick look, a link to the page for the full view |

Inside a drawer, keep the summary above the fold and move long histories into tabs or "lihat semua" links.

## Order

1. **Identity and status:** name, key identifiers, status badge, the owner or parent (homeroom teacher, branch), primary actions.
2. **Stats that mean something:** two to four numbers the role acts on (students, exams held, average score in scope). A number without a decision attached is dropped.
3. **Grouped panels:** relations grouped by the user's goal (academics, assignments, activity), as tabs when there are many, as a grid of panels when there are two or three. Frequently used groups first, history last.
4. **Member table:** the large relation (students of the class) as a full `DataTable` with its own search, filters, and pagination.

Example of the reasoning, not a template: a class page puts the class name, year, homeroom teacher, and status at the top; students, exams held, and subjects as stats; panels for the exam schedule and recent assignments side by side; then the student table. A teacher who only teaches one subject there sees the same identity, stats computed in scope, only the panels for that subject, and the student table without the columns they may not see.

## Blocks per data shape

| Data shape | Block | Rules |
| --- | --- | --- |
| `belongsTo` (class, teacher, branch) | Info field with a link | Name, not the id |
| `hasMany` that grows (submissions, transactions) | Count plus the latest five, "lihat semua" opens the filtered list | Paginate inside the block when shown in full |
| Numbers over time (scores, deposits) | Line or bar chart | Same scale only (normalize to 0 to 100 when scales differ), state the period, show the value as text too |
| Numbers by category (score per subject) | Bar chart or a ranked list | Averages from SQL in scope; show the count each average is based on |
| Status or score against thresholds | Badge with text and token color (`success`, `warning`, `danger`) | Thresholds are a business rule (R-xxx, level 3); color never carries the meaning alone |
| Files (submitted PDF, documents) | File row: type icon (PDF in the `danger` tone), title, size or date, score badge when graded, download | Download goes through the checked endpoint (`upload.md`) |
| Given but not done (assignments not submitted) | List with due date and an overdue marker | Define "not done" in the spec: assigned to this student, not excluded, before or after the deadline; ask when the domain does not say |
| Dates and events | Activity timeline | Newest first, grouped by day |
| Login sessions and devices | Card list: device type icon, OS logo, browser, last active, current session marked | Parse the user agent on the server; OS logos from simple-icons (CC0, brand guidelines apply), device icons from Lucide as the fallback; IP shown only to roles that need it |

## Loading and failure

- Each block fetches and fails on its own (`references/frontend/navigation-and-loading.md`): its own skeleton shaped like its content, its own error with retry, its own empty state.
- The identity block loads first; slow aggregates never block it.
- Large relations load when their tab opens.

## Fewer blocks for a role

- Build the layout from the list of blocks the role receives, not from a fixed grid with holes. Two panels become a 50/50 row; one panel takes the full width.
- Stats that the role cannot see are removed, and the remaining ones keep their size; never show "0" or "-" for a hidden stat.
- Split rows follow `references/frontend/composition.md` (content grows with the panel).
- Groups shown side by side inside a block (submitted and not yet done, income and expense) are panels of equal height on wide screens. When one side has no data it keeps its panel and shows the ui-react `EmptyState` centered in it; never a bare line of text or a missing column that leaves the row lopsided.
- Review the view as the most restricted role, not only as admin.
- A number or panel that becomes constant for a role ("Mata pelajaran: 1" for a teacher of one subject, an "overall average" over a single subject) is dropped for that role; it repeats what the remaining blocks already say.

## Common mistakes

- Showing every relation because it exists.
- Averages across subjects with different scales or periods.
- A red-yellow-green badge with thresholds the AI picked.
- "Belum dikerjakan" counted from all assignments, including ones never assigned to the student.
- A drawer that fetches everything in one request and blanks out when one block fails.
- A layout designed for admin that leaves empty columns for teachers.
