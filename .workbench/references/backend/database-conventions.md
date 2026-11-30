---
name: db-conventions
type: reference
scope: global
version: 0.2.0
status: draft
description: Default database conventions (naming, keys, foreign keys, indexes, integer money and quantities, UTC time, audit columns, status columns, migrations) and which ones are class B decisions locked at kickoff, checked against starter A's migrations.
depends_on: [security-baseline]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "Starter A tests/Feature/Database/ConventionsTest.php passes against the real migrations"
---

# Database conventions

> Version-sensitive. The code here shows patterns, not versions. Before writing code, read the official documentation of the versions the project uses, and keep them current (`rules/global/dependency-currency.md`).

Defaults for every project. Items marked **class B** are decided with the client at kickoff and recorded in the system design; everything else is class A and applies without asking.

## Naming

- Tables: `snake_case`, plural English (`deposits`, `audit_logs`). Pivot: both singular names in alphabetical order (`role_user`).
- Columns: `snake_case`. Foreign keys: `{singular}_id` (`user_id`, `actor_id` when the role needs a name).
- Booleans: `is_*` / `has_*`. Timestamps of events: `*_at` (`verified_at`, `expires_at`).
- Names come from the glossary "Model" and "Tabel / kolom" columns; never invent a second name for the same thing.

## Keys (class B: record identity)

| Choice | When | Starter A |
| --- | --- | --- |
| `bigint` auto-increment (`$table->id()`) | IDs stay internal | `users`, `audit_logs` |
| UUID v7 (`$table->uuid('id')->primary()`, `HasUuids`) | IDs appear in public links, external APIs, or merged data | `uploads` |

- UUID v7 is time-ordered, so it indexes like an auto-increment.
- Polymorphic owner columns are strings (`uploadable_id` `string(36)`), so they fit both key types.

## Foreign keys

- Every relation has a real constraint: `$table->foreignId('user_id')->constrained()`.
- The delete rule is explicit and matches the domain:

| Rule | When |
| --- | --- |
| `cascadeOnDelete()` | Children with no meaning alone (order lines) |
| `nullOnDelete()` | History that must survive (uploads, audit logs) |
| `restrictOnDelete()` | Records that block deletion (an account with transactions) |

- Foreign keys are indexed. `foreignId()->constrained()` adds the index on MySQL and Postgres.

## Indexes

- Index the real filter and sort patterns, as composite indexes in the order of the query (`status, expires_at` for "temporary and expired").
- Unique constraints for business uniqueness (email, invoice number per year), not only validation rules.
- Prefix search columns get a normal index (`LIKE 'term%'` uses it). Long-text search uses FULLTEXT or a search engine (see `performance.md`).
- Check with `EXPLAIN` before adding indexes "just in case"; every index slows writes.

## Values

- **Money:** integer in the smallest unit (`unsignedBigInteger('amount')`; IDR has no minor unit, so the value is rupiah). Never `float` or `double`. Store the currency only when the project has more than one (class B: currency).
- **Quantities that are weighed or measured:** integer in the smallest unit the domain uses (grams, not kilograms with decimals), with the unit in the column name or the glossary (`weight_grams`).
- **Percentages and rates:** integer basis points (`1250` = 12.50%) or a decimal with fixed scale (`decimal(5,2)`), as the domain rule says. Never float.
- **Time:** stored in UTC (`timestamp`). Displayed in the project time zone (class B) by the UI helpers. Dates without time (birthdays, due dates) use `date`.
- **Status columns:** `string` with values from `docs/domain/lifecycle.md`, cast to a PHP enum (`UploadStatus`). Enum vs lookup table is class B: enum when the list is fixed by code; lookup table when the client edits the list.
- **JSON columns:** only for data that is never filtered or joined (audit `changes`, settings blobs).

## Audit columns

- `created_at`, `updated_at` on every table (`$table->timestamps()`); insert-only tables keep only `created_at` (`audit_logs`).
- `created_by` / `updated_by` (foreign key to `users`, `nullOnDelete`) when the screen must show who made a record.
- Sensitive operations go to `audit_logs` through `AuditLogger` instead (`security-checklist.md`).

## Deletion (class B: deletion policy)

- Soft delete (`$table->softDeletes()`, `SoftDeletes`) for records with financial, legal, or historical meaning. Unique indexes on soft-deleted tables include `deleted_at`, or are enforced in code, so a deleted record does not block a new one.
- Permanent delete for drafts, temporary data, and records the client marked as disposable.
- Ledger rows and posted transactions are never edited or deleted; corrections are new rows (`money.md`).

## Migrations

- One logical change per migration; the file name says what it does (`add_role_to_users_table`).
- Never edit a migration that already ran in production; add a new one.
- `down()` reverses `up()`.
- Destructive commands are blocked in production (`DB::prohibitDestructiveCommands` in starter A).
- Seeders create fictional data only; no copy of client data.

### Migrations on a live database

From the first production release on, every migration runs while the old code may still be serving requests. Adapted from the ECC `database-migrations` skill (MIT).

- Schema changes and data changes are separate migrations. A backfill never shares a migration with the `ALTER TABLE` it depends on.
- New columns are nullable or have a default. A required column on an existing table takes three steps: add it nullable, backfill, then add `NOT NULL` in a later migration.
- Indexes on large existing tables are built without blocking writes: `CREATE INDEX CONCURRENTLY` on PostgreSQL (outside a transaction: `public $withinTransaction = false;` in Laravel, `-- +goose NO TRANSACTION` in goose, a custom SQL migration in Prisma). MySQL 8 builds most indexes online (`ALGORITHM=INPLACE, LOCK=NONE`).
- Renames and type changes use expand and contract: add the new column, write to both, backfill, switch reads, stop writing the old one, drop it in a later release. A direct `renameColumn` is only for tables that are not live yet.
- A column is dropped only after the release that stopped using it is deployed everywhere.
- Large backfills run in batches (a few thousand rows per statement, keyed by id) from a job or command, not in one transaction inside the migration.
- Production rollback is a new forward migration. `down()` stays correct for local work and for a failed deploy that never served traffic.
- Before a release, list what will run (`php artisan migrate --pretend`, goose `status`, `prisma migrate status`), try it on a copy of production data when tables are large, and write the recovery step in `docs/release-checklist.md`.

## Executable examples (starter A)

`tests/Feature/Database/ConventionsTest.php` reads the schema built by the real migrations and checks:
- foreign keys with an explicit delete rule (`uploads.user_id`, `audit_logs.actor_id`);
- composite indexes for the real queries;
- snake_case plural tables and snake_case columns;
- timestamps, including the insert-only audit table.

Copy one assertion per new table that carries money, status, or a foreign key.

## Profiles B and C

The same conventions apply.
- Go: goose migrations in SQL, with `BIGINT` for money (smallest unit) and `TIMESTAMPTZ` stored in UTC.
- Express: the migrations of the chosen ORM (Drizzle or Prisma, decided in Phase 9).
