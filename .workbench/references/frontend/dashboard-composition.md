---
name: dashboard-composition
type: reference
scope: global
version: 0.2.2
status: draft
description: Composing a dashboard per role from the data that role owns - the dashboard map, density for high-access roles, three ways to open the page without repeating a figure, horizontal groups with varied card sizes and widget anatomies, live monitoring, and what to avoid; the look comes from dashboard-signature.
depends_on: [composition, data-display, ui-behavior, visual-composition]
stacks: []
verification: "A feature spec with a dashboard has a map per role (data, question, component, group), an admin dashboard has at least four horizontal groups and three charts, no figure appears twice on one screen, and two roles do not share one layout"
components: [section-row, data-panel, dashboard-hero, stat-card, activity-feed, entity-list]
---

# Dashboard composition

A dashboard answers the questions of one role with the data that role owns. It is composed per role; one layout for everyone with different numbers is a defect (Evaluasi Real Project #1, RP1-01 and RP1-02). Ferdi's examples below show a pattern, not a template.

## Map before building

Before any UI, write a map per role in the feature spec ("Peta dashboard per role"):

| Data the role owns | Question it answers | Component | Group |
| --- | --- | --- | --- |
| Contoh: exam scores per class per month | Which class is falling behind? | Line chart per class | 2 |

Start from the system design tables and relations the role can read, two levels deep (`skills/feature-gap-analysis/references/relation-scan.md`). Data that looks small still gives counts, ratios, trends, rankings, and extremes (`references/frontend/data-display.md`).

## Density

- A role with wide access, such as an admin, gets at least four horizontal groups and three or four charts made from the data and relations it can read.
- A narrow role (a student) gets fewer groups, each about its own work: what is due, what is new, how it is going.
- Order, number of groups, and kinds of components may differ between roles. Each role's composition is designed, not filtered from the admin page.

## Opening the page

The top of a dashboard is not always four stat cards, and it is not everything merged into one block. Pick one of three per role and write the reason:

| Opening | When |
| --- | --- |
| `DashboardHero` in words: greeting, one summary sentence, the main action, and a date block, an assistant prompt, or an illustration; the figures live in the cards below | Most roles: the role starts the day here and needs orientation (a student, a teacher, the owner of a small shop). The default of `references/frontend/dashboard-signature.md` |
| `DashboardHero` with one set of two to four key figures | The role decides its day from those few figures; they never appear again on the screen |
| A row of `StatCard`s | The role checks a few numbers many times a day (an operator, a cashier lead) |

A figure appears once on the screen: never the same value in the hero and in a stat card, or in two cards. Charts, lists, and tables get their own cards below the opening. Counts of the demo data or of tables and relations are never content (GPT-6 Luna's school dashboard in `sandbox/workbench-dashboard-stress-test/`, 2026-11-09, did all three).

Contoh of the hero with figures (studied from a client dashboard, not copied): a dark block in the brand hue with a faint dot pattern fading toward one corner, a logo tile and the app name, an eyebrow, a large greeting, one sentence, and a row of figures separated by a thin line above each; the cards below show other data.

## Building the groups

- Every horizontal group is a `SectionRow`: 2 to 6 items with varied ratios, for example one wide chart beside two stacked panels (`SectionStack`). All items of a group share one height; sizes vary inside the group through ratios and stacks, which gives the bento of varied card sizes of `references/frontend/dashboard-signature.md`.
- Each card takes the widget anatomy that fits its figure (`dashboard-signature.md`, "Widget anatomies"); neighbors differ in anatomy or size.
- A panel whose data grows or can be empty is a `DataPanel`. Lists of people use `EntityList` or `EntityCell`, never names alone.
- Charts sit in panels with a title that states the question ("Kelas mana yang turun?"), not the metric name alone.
- Time-based content and people (a calendar, notifications, a members list) may form a right rail of about 30% of the body; its width, content, and collapse are in `references/frontend/dashboard-signature.md`, "Frames and zones" (3).
- Live monitoring (an exam in progress, orders coming in): a summary row, then a live list (`ActivityFeed` in a `DataPanel`) beside a table or chart, then the analytics (time per question, violations over time).

Contoh for proctoring an exam: group 1, four numbers (participants, answering, finished, violations); group 2, ratio [2, 1], the participants table with avatars beside the live log; group 3, violations over time beside the time per question.

On a phone the dashboard is the same design, adapted (ADR-0052, `references/frontend/responsive-art-direction.md`): every group and card arrives in an adapted form with its placement decided, and none is dropped without a written reason; `references/frontend/data-display.md` still decides how tables and dense data change form.

## Avoid

- The same layout for every role.
- A single chart on an admin dashboard.
- A wall of identical stat cards as the only content.
- The same figure in the opening and in a card, or in two cards.
- Cards that count the dashboard's own data model ("relasi data", "12 tabel").
- Half-empty panels or items of uneven height in one row.
- Numbers without the question they answer.
