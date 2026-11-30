# Relation scan for a detail view

Use when a feature shows the detail of an entity (a drawer from a table or a detail page). The goal is to propose a detail that is useful for each role, from data that really exists, without leaking what a role may not see.

Read with:
- `references/backend/role-scoped-data.md`: block matrix, payload rules, per-role tests;
- `references/frontend/detail-composition.md`: drawer or page, order of blocks, blocks per data shape.

## Steps

1. Read the migrations and models (or the system design tables) of the entity and everything related to it. Write the entity map into the "Peta relasi" table of the feature spec: one row per relation line of the entity in the erDiagram (a table related twice gets two rows), with cardinality and expected size. `check-feature-spec` compares the table with the erDiagram and fails on a relation that has no row. Scan two levels deep: the relations of the entity (level 1), then the relations of each related entity that carry numbers, status, or people (level 2). Contoh for a class: homeroom teacher and subject teachers (through teaching assignments), the students, the assignments and exams given to the class, and from the students' scores the highest score and the average. A detail that shows only level 1 usually misses the numbers people open it for.
2. Map each relation and column to a block:

   | Source | Block |
   | --- | --- |
   | `belongsTo` | Info field (name of the related record, linked) |
   | `hasMany` | Count as a StatCard + the latest five with a "lihat semua" link |
   | Numbers over time | Trend chart, same scale only, period stated |
   | Numbers per category | Bar chart or ranked list, averages from SQL with their counts |
   | Status or score against thresholds | Badge with text; thresholds are a business rule |
   | Files | File row with type icon, checked download |
   | Given but not done | Pending list; the definition of "not done" is written in the spec |
   | Dates and events | Activity timeline |
   | Sessions and devices | Device card list (server-parsed user agent) |

3. Decide every row of the "Peta relasi": `tampil U..` (the block that shows it), `tidak: {alasan}`, or `nanti: F-xx`. Then write the blocks into the "Pohon UI" and decide the container from the amount of content (`detail-composition.md`, container table in `ui-behavior.md`):
   - many relations go to a full `SideDrawer` with a tab per relation group, or to a page. Example for a user: Ringkasan (identity, role, permissions), Aktivitas (activity log), Keamanan (login sessions), Pesanan (orders with their payments);
   - data read top to bottom like a receipt goes to a `SidePanel`.

   The order stays identity, stats, grouped panels, member table. A large relation loads when its tab opens ("Cara muat": `saat tab dibuka`), never with the whole detail.
4. For every block, fill the "Blok detail per role" table in the feature spec:
   - source and endpoint;
   - what each role sees;
   - the scope as a query condition;
   - the rule (R-xxx).

   Who sees what is level 3 unless the PRD or the system design matrix already decides it.
5. Mark every block that needs a new endpoint, query, or column. Those are level 2 proposals.
6. List the per-role tests the feature needs (`role-scoped-data.md`, section 4).
7. Never invent data that is not in the database. A block without a data source is dropped, not faked. A threshold, formula, or definition the domain does not give becomes a question, not a default.

## Output format in the feature spec

```markdown
### Usulan tambahan (centang yang disetujui)
- [ ] Detail drawer {entitas}: identitas dan status (data ada), rata-rata nilai per mapel (butuh endpoint baru, agregat ter-scope), tugas terbaru dengan nilai (butuh endpoint baru), sesi login (admin saja, butuh endpoint baru)

### Butuh konfirmasi
- [ ] Ambang warna badge nilai (hijau, kuning, merah): berapa? (R-xxx baru)
- [ ] Guru boleh melihat nilai mapel lain milik siswa di kelasnya? (usulan: tidak)
```
