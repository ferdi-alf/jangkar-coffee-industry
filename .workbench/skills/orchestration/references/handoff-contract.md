# Handoff contract

Every task given to a subagent, or run as a separate role in the same session, starts from this contract. The receiving agent starts with no context: the contract is all it knows.

## Contract

```yaml
task:
  id: relation-scan-student       # short, unique in this task list
  objective: >
    Find every table related to students and how each relation is defined.
scope:
  target: app/Models, database/migrations
  allowed_changes: []             # empty = read-only; otherwise an exact file list no other agent touches
  excluded:
    - unrelated modules
    - .env and any secret
context:
  required:                       # files the agent must read first
    - docs/02-system-design.md
    - docs/features/07-siswa.md
permission: read_only             # read_only | write: <file list>
output:
  - findings                      # what is true, one item each
  - evidence                      # file:line or the exact command and its output, per finding
  - proposals                     # optional, clearly separated from findings
  - risks
  - open_questions                # what the agent could not settle; never guesses
completion:
  requires_evidence: true
  stop_when: >
    Every model with a relation to Student is listed, or the agent reports
    which part it could not read.
```

## Writing the prompt

Turn the contract into the agent prompt in plain sentences:
1. One line of purpose: what the result will be used for.
2. The scope and the exclusions, with paths.
3. The files to read first.
4. The permission. For read-only agents say it explicitly: "Do not edit, create, or delete files."
5. The output format, field by field, and the evidence each finding needs.
6. When to stop, and what to do when something is unclear: report it under `open_questions`, do not guess.

Never put secrets, `.env` content, or user data in a prompt. Point to files instead of pasting large content.

## Roles and their usual contracts

| Role | Objective | Permission | Key output |
| --- | --- | --- | --- |
| Explorer | Locate existing code, components, relations, patterns | read_only | Paths with `file:line`, how each is used, what can be reused |
| Researcher | Read official documentation for a version in use | read_only, web allowed | Facts with source URL, version, and date checked |
| Reviewer | Check a diff against the feature spec, Definition of Done, and rules | read_only, may run tests and linters | Findings with severity, evidence, and the rule or criterion broken |
| Implementer (`feature-builder`) | Build one `builder` row of the "Rencana tugas" of an approved feature spec | write: the File cell of that row | The diff, the V tests run with their output, missing facts |

### A builder task from a feature spec

```yaml
task:
  id: F-03/T4
  objective: >
    Endpoint pesanan A5 untuk D6 (docs/features/03-users.md, Rencana tugas, row T4).
scope:
  target: app/Http/Controllers
  allowed_changes:
    - app/Http/Controllers/UserOrderController.php
  excluded:
    - every file not listed above
    - .env and any secret
context:
  required:
    - docs/features/03-users.md       # rows T4, A5, D6, U10, U11, K2, and V2 only
    - app/Policies/UserPolicy.php
permission: "write: app/Http/Controllers/UserOrderController.php"
output:
  - files_changed
  - tests_run                         # V2 with the command and its output
  - missing_facts
  - outside_contract
completion:
  requires_evidence: true
  stop_when: >
    V2 is green, or the rows do not give a fact the code needs.
```

## Checking the result

- Open at least the cited lines for every finding that changes the plan.
- Rerun a command when the decision depends on its output.
- A finding whose evidence does not hold is dropped and, when it matters, reported as a disagreement.
- Results from different agents that disagree are settled by reading the code, not by majority.
