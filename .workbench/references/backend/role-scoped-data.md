---
name: role-scoped-data
type: reference
scope: global
version: 0.2.0
status: draft
description: Showing related data per role without leaking it - the entity and relationship map, the block by role by scope matrix, payload rules (a block a role may not see is never sent), aggregates computed inside the same scope, file access re-checked, per-role tests, and the code shape for profiles A, B, and C.
depends_on: [security-baseline, security-checklist, api-contract, upload-backend]
stacks: []
verification: "For a detail view with blocks that differ per role, the per-role tests prove that a restricted role receives no key of a hidden block, that its aggregates count only in-scope rows, and that direct API or file URLs outside its scope return 403 or 404"
---

# Role-scoped data

A detail view that shows related data (grades, assignments, files, sessions) is where access rules leak most often: the list endpoint is checked, the drawer is checked, but an aggregate, a "latest 5" block, or a file link is not. This reference makes every block carry its own rule.

## 1. Map what exists

Before proposing blocks, read the migrations, models, and system design (`skills/feature-gap-analysis/references/relation-scan.md`):

| Map | Content |
| --- | --- |
| Entity map | Entities, keys, relations with cardinality, and which table is the source of truth |
| Relationship capability | Per relation: is it worth showing (it helps a decision or a task), how large it grows, and whether it can be aggregated honestly (same scale, same period) |
| Role matrix | From the system design "Matriks role × permission", including the "Syarat" column (own record, own subject, own class) |

Relations that do not exist are not invented; a block that needs a new table or column is a level 2 proposal marked as such.

## 2. Block matrix

Every block of a detail view gets a row in the feature spec ("Blok detail per role", `templates/feature-spec.md`), with the U id of the block in the "Pohon UI":

| U | Blok | Sumber data | Endpoint | Admin | Guru | Scope | Aturan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| U4 | Identitas siswa | `students` | `GET /api/students/{id}` | lihat | lihat | siswa di kelas yang diajar | R-010 |
| U7 | Rata-rata nilai per mapel | `exam_scores` | `GET /api/students/{id}/grades` | semua mapel | mapel yang diampu | `teacher_subjects` | R-014 |
| U9 | Sesi login | `sessions` | `GET /api/students/{id}/sessions` | lihat | tidak | - | R-020 |

- Who sees what is a business rule: AI proposes it, Ferdi or the client decides (level 3).
- A scope is written as a query condition, not as words only ("`subject_id IN (teacher's subjects)`").
- "Tidak" means the block does not exist for that role: no request, no key, no empty placeholder.

## 3. Payload rules

1. **Hidden means absent.** Data a role may not see is never in the response or the Inertia props. Hiding it with CSS, a `can` flag, or a client-side filter is a leak.
2. **One rule, one place.** The permission and the scope live in the policy and a query scope that both the endpoint and every aggregate use. Never repeat the condition by hand in a second query.
3. **Per-block endpoints** (or deferred props) let each block check its own permission and fail on its own. A single "everything about the student" endpoint must build its payload from the same per-block checks.
4. **Aggregates share the scope.** An average, count, chart, or "latest 5" is computed in SQL from the scoped query. A teacher's average over all subjects is a leak even when the individual grades are hidden.
5. **Counts can leak too.** "12 tugas belum dikerjakan" for a teacher counts only assignments in scope.
6. **Files are re-checked at download** (`references/backend/upload.md`): the link shown in a block is not the authorization; the download endpoint checks the same policy. For very sensitive files use policy-checked downloads instead of shareable signed links (backlog B-28).
7. **IDs from the client are scoped.** `GET /api/students/{id}/grades?subject_id=9` returns 403 or an empty result when subject 9 is outside the teacher's scope, never the data.
8. **`can` flags for UI only.** The server sends `can.view_sessions` so the UI does not render a block that would be refused; the endpoint still checks.

## 4. Tests per role

For each detail view, at least:

| Test | Asserts |
| --- | --- |
| Full role sees every block | All keys present |
| Restricted role, block it may not see | Key absent from the payload (`assertJsonMissingPath`), endpoint returns 403 |
| Restricted role, scoped block | Only in-scope rows; aggregate equals the value computed from in-scope rows only |
| Direct URL outside scope | Detail, block endpoint, and file download for an out-of-scope record return 403 or 404 |
| Filter or id parameter outside scope | No data from outside the scope |

Seed data must include rows outside the restricted role's scope; a test that passes only because there is no other data proves nothing.

## 5. Code shape

### Profile A (Laravel + Inertia)

```php
// app/Models/ExamScore.php: one scope used by lists, blocks, and aggregates
public function scopeVisibleTo(Builder $query, User $user): Builder
{
    return $user->isAdmin()
        ? $query
        : $query->whereIn('subject_id', $user->taughtSubjectIds());
}

// app/Http/Controllers/Api/StudentGradeController.php
public function index(Request $request, Student $student): JsonResponse
{
    Gate::authorize('viewGrades', $student);

    $averages = ExamScore::query()
        ->visibleTo($request->user())
        ->where('student_id', $student->id)
        ->join('subjects', 'subjects.id', '=', 'exam_scores.subject_id')
        ->groupBy('subjects.id', 'subjects.name')
        ->select(['subjects.id', 'subjects.name'])
        ->selectRaw('ROUND(AVG(score), 1) as average')
        ->get();

    return ApiResponse::ok($averages);
}

// app/Http/Resources/StudentResource.php: blocks absent for roles without access
'sessions' => $this->when($request->user()->can('viewSessions', $this->resource), fn () => SessionResource::collection($this->sessions)),
'can' => ['view_sessions' => $request->user()->can('viewSessions', $this->resource)],
```

- Policies hold the role and record checks (`viewGrades`, `viewSessions`); scopes hold the row filter.
- `Model::shouldBeStrict()` (starter A) makes a lazy-loaded relation in a block fail in tests.
- Inertia pages that pass blocks as props use the same `when()` rule; deferred props (`Inertia::defer`) are fine for slow blocks.

### Profiles B and C (Next.js + Go or Express)

- The handler checks the permission for the block, then calls a repository function that takes the requesting user's scope as an argument (`ListGrades(ctx, studentID, scope)`); the query applies it in SQL.
- Response types are per role or per block. A field a role may not see is not a nullable field set to null: it is a different struct or the block endpoint is not called.
- Next.js server components fetch blocks with the user's token; never fetch with a service credential and filter in the component.

## Related

- `rules/global/security-baseline.md`: per-item authorization, filter and sort allowlists.
- `references/frontend/detail-composition.md`: how the allowed blocks are laid out per role.
- `skills/security-audit/references/data-isolation-and-lifecycle.md`: derived-data disclosure classes.
