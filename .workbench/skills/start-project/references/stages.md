# Stages without their own skill

Steps for stages 6, 7 (the vertical slice after gap analysis), and 8; stage 5 runs `skills/design-direction/SKILL.md`, which also points to steps 1 to 4 of stage 6 below. Each stage ends at its gate in the stage map of `SKILL.md`. Run one stage per session.

`<workbench-root>` is the workbench folder (see Paths in `SKILL.md`). Workbench files named below are read from `.workbench/` in the project.

## Stage 5: Design direction

Stage 5 has its own skill: `skills/design-direction/SKILL.md` (ADR-0063). It detects the local asset tools, then builds two running slices (`/arah/a` and `/arah/b`) in the real stack, with real assets and fonts, and no placeholder. It runs steps 1 to 4 of stage 6 first (commands written in full with `<workbench-root>`; a stack without a starter gets a framework app from its official command, then the same packages, dependency check, and renaming), so the slices live in a scaffolded app. Before the gate, `docs/design/direction.md` holds only per direction the thesis, signature moves, palette with color strategy, real fonts, and nearest references; the rest is written after Ferdi picks, for the chosen direction only. An independent reviewer scores the slices. After Ferdi's choice it writes `docs/design/` for the chosen direction only and syncs with the chosen recipe. Stage 5 writes code: the slices, and the chosen one becomes the foundation of stage 6.

Gate: Ferdi chooses the design direction on localhost and approves the navigation map.

## Stage 6: Foundation

Run stages 6 to 8 in a session opened in the project folder (`SKILL.md`, step C0).

Steps 1 to 4 run in stage 5 since 0.40.0 (ADR-0063); run them here only for a project that passed stage 5 before 0.40.0. Their text stays here because stage 5 points to it. The scripts are in `<workbench-root>/scripts/`, not in `.workbench/`. For a stack without a starter (`nextjs` alone), step 1 becomes the framework's official create command; steps 2 to 4 stay.

1. Copy the starter for the stack into the project (refuses to overwrite existing files):

       node <workbench-root>/scripts/scaffold-starter.mjs --project .

2. Vendor the UI packages and point the web app at them:

       node <workbench-root>/scripts/sync-to-project.mjs --project . --packages

3. Bring every dependency to its current version (`rules/global/dependency-currency.md`). The starter may be weeks or months old:

       node <workbench-root>/scripts/check-deps.mjs --project .

   Upgrade each `upgrade` row (runtimes to the latest LTS, everything else to the latest stable at least seven days old, Docker tags included), read the upgrade guide of every major, fix breaking changes, and commit the lockfiles. A major that cannot move yet goes into a project ADR with the reason and the date to check again.
4. Rename what still carries starter names: package names (`starter-web`, `starter-api`), the Go module (`example.com/starter/api`), the Laravel `APP_NAME`, page titles. Keep everything else as the starter has it.
5. Apply `docs/design/direction.md` and `docs/design/tokens.json` (`docs/03-design.md` in projects started before 0.18.0): set `data-style` (and `data-treatment` when used) on the root element, `data-palette` or the project's `--brand*` variables, the fonts (`design-system/README.md`, section Fonts), radius, and dark mode behaviour as the recipe in `.workbench/design-system/styles/<style>.md` describes. Screens follow `references/frontend/ui-behavior.md` and `navigation-and-loading.md`.
6. Build the sidebar from the navigation map: one menu config, items filtered by permission (the starter's navigation file shows the pattern). Pages that do not exist yet are left out of the menu, not linked to a 404.
7. Follow the starter README: create `.env` from `.env.example` with local values only, start the local database (Docker or the embedded dev database), run migrations and the seed against that local database. Add the key names from `docs/external-services.md` to `.env.example` and `.env` (empty), and tell Ferdi which ones need test keys (`rules/global/external-resources.md`). When Ferdi pastes a key in the chat, write it into `.env` only and never repeat it.
8. Run the starter's quality gate with `skills/verification-loop/SKILL.md` and fix every failure.
9. When a mobile app is in scope, copy the mobile starter next to the web app (it exports the style and palette into `lib/config/tokens.dart`):

       node <workbench-root>/scripts/scaffold-starter.mjs --project . --mobile flutter --palette <palette>        # or --mobile react-native

   A project palette that is not a preset is exported from its CSS file instead (`references/mobile/design-recipes.md`, section Tokens). Export again whenever the style or palette changes. Rename the app (Flutter: `workbench_app` and `dev.workbench`; React Native: `name`, `slug`, `scheme`, and the package ids in `app.config.ts`), build the tabs from the navigation map, point the API address at the local API (`API_BASE_URL` or `EXPO_PUBLIC_API_BASE_URL`), and run the starter's checks (`flutter analyze` and `flutter test`, or `npm test`, `npm run typecheck`, and `npm run lint`). Every backend starter serves the token routes the app signs in with.

Gate: the app runs locally, login works with the seeded account (on the mobile app too when it is in scope), every quality check is green, and the dependency check shows nothing to upgrade except versions held in an ADR. Report the commands and their results.

Never run migrations against a shared or production database, never deploy, and never commit secrets. Those need Ferdi's explicit permission.

## Stage 7: Feature loop (after the gap analysis is approved)

The feature spec and gap proposal come from `skills/feature-gap-analysis/SKILL.md` (`templates/feature-spec.md`).

Before building any UI, read these whole files from `.workbench/` (not a range up to a heading):

| Work | Read |
| --- | --- |
| Any page | `references/frontend/ui-behavior.md`, `references/frontend/composition.md`, `references/frontend/data-display.md`, `rules/global/writing-and-visual-style.md` |
| A form | `references/frontend/form-layout.md` |
| A detail view or a page with relations | `references/frontend/detail-composition.md` |
| A dashboard home or a page with a visual brief | `references/frontend/dashboard-composition.md` (dashboards), `skills/design-composition/SKILL.md` to its Gate section, `references/frontend/visual-composition.md`, `references/frontend/visual-assets.md` |

After Ferdi approves the proposal:

1. Run the dependency check again. Upgrade patch and minor versions now; plan a waiting major as its own task. Fix reported vulnerabilities before the feature.
2. Build the "Rencana tugas" of the spec wave by wave. Its default order is the vertical slice: migration → model and access rules → endpoint (contract in `references/backend/api-contract.md`) → UI → client state. Print the waves with `node .workbench/skills/feature-gap-analysis/scripts/check-feature-spec.mjs docs/features/NN-x.md --waves`. A `builder` task goes to the `feature-builder` agent with a handoff contract filled from its row (`skills/orchestration/SKILL.md`, step 4); a `utama` task stays in this session. The next wave starts only after the tests of the current one are green. Rules, calculations, permissions, and bug fixes get their failing test first (`skills/tdd-workflow/SKILL.md`); critical journeys get an E2E test (`references/frontend/e2e-testing.md`).
3. Apply the checks of `references/backend/security-checklist.md` (per endpoint, per form) and the list and search rules of `references/backend/performance.md`. When the feature touches authentication, authorization, uploads, payments, webhooks, outbound URLs, exports, or AI features, review its diff with `skills/security-audit/SKILL.md` in guidance mode and record the result (findings and baseline deviations) in the feature spec.
4. Run `skills/verification-loop/SKILL.md` for the slice.
5. For every main page of the feature (a dashboard per role, a main list, a main detail), run `skills/visual-qa/SKILL.md`: screenshots on desktop and phone, the checklist, one polish pass, and Ferdi's visual approval.
6. Copy `templates/definition-of-done.md` into the feature spec and tick each item only with evidence (test name, command output, file).

Gate: every Definition of Done item is ticked with evidence or marked "tidak relevan" with a reason, including Ferdi's visual approval of the main pages. Then the next feature starts with its own gap analysis.

## Stage 8: Verification and release

1. Run `skills/verification-loop/SKILL.md` for every app in the repository, with the dependency check in strict mode (`check-deps.mjs --strict`), and record the output. Every runtime, library, and Docker image is current or held in an ADR, and no known vulnerability is open.
2. Walk the "Before release" section of `references/backend/security-checklist.md` and the performance rules of `references/backend/performance.md`; record each item with evidence.
3. Read the "Env and deploy" section of the stack profile in `references/architecture/`. List the production environment variables (names only, never values), the migration plan, backups, and rollback.
4. For an app with personal data, payments, or several tenants, recommend a full `skills/security-audit/SKILL.md` run (profile `quick` or `standard`) to Ferdi. Ferdi decides; the run folder stays outside the repository, and only its summary and follow-up tasks enter the project.
5. Run `skills/production-audit/SKILL.md` on the evidence above.
6. Write `docs/release-checklist.md` with the results, the audit score, open items, and who must act on each.

Gate: Ferdi approves the release. Deploying is done by Ferdi, or needs Ferdi's explicit permission for each deploy.
