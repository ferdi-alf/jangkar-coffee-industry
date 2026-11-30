---
name: domain-lifecycle
type: template
scope: global
version: 0.1.0
status: draft
description: Lifecycle skeleton listing the states of each stateful entity and the allowed transitions with actor and conditions.
depends_on: [domain-rules]
stacks: []
verification: "Every status column in the system design maps to a lifecycle in the dry run"
---

<!--
Guidance for the AI (delete all comments in the output):
- Output path: docs/domain/lifecycle.md.
- One section per entity that has a status (for example a deposit, an order, a withdrawal).
- State codes are English snake_case (used in the database); labels are in the document language.
- Every transition names who triggers it and which rule (R-xxx) governs it.
- Transitions not listed are forbidden. Say so explicitly.
- Mark transitions you inferred as "asumsi" and link a question.
-->

# Lifecycle dan status: {Nama project}

| | |
| --- | --- |
| Status | Draf, menunggu review |
| Tahap pipeline | 2. Domain discovery |
| Tanggal | YYYY-MM-DD |

## {Entitas}

### Status

| Kode | Label | Arti | Status akhir? |
| --- | --- | --- | --- |
| `draft` | | | tidak |

### Transisi

| Dari | Ke | Pemicu | Siapa | Syarat / aturan | Status |
| --- | --- | --- | --- | --- | --- |
| `draft` | | | | R-xxx | terkonfirmasi / asumsi |

Transisi yang tidak tercantum di tabel ini tidak diizinkan.

```mermaid
stateDiagram-v2
  [*] --> draft
```
