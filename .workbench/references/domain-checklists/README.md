# Domain checklists

Modules used by the `domain-discovery` skill. Each module covers one kind of domain behavior that many projects share, independent of the business itself. A project uses every module that applies; most projects need one to three.

| Module | Use when the system | Status |
| --- | --- | --- |
| `money.md` | Stores a balance, records payments, or calculates an amount of money | draft |
| `scheduling.md` | Books time slots, shifts, or appointments | planned |
| `competition.md` | Runs matches, scores, rankings, or tournaments | planned |
| `inventory.md` | Tracks stock, items in and out, or reservations of goods | planned |

## Using modules

- **Conditional items** ("If backdating is allowed: …"):
  - condition false by a client answer → result `tidak relevan: {condition} tidak berlaku (Q-xxx)`;
  - condition still unknown → ask the condition first, then add the item's own question with "Bergantung pada: Q-xxx"; result `Q-xxx (bergantung pada Q-yyy)`.
- **Assumptions from the brief:** a brief statement that the AI inferred (volume, number of branches, who the users are) is not a source. A rule that depends on it gets a question; only text the client wrote counts as a source.
- **Planned modules:** when the project matches a module with status `planned`, do not improvise its checklist. Add a row `{module}: modul planned, dilewati` to "Hasil checklist domain", cover the topic with questions from the concept list (domain-discovery step 4), and name the module at the gate so Ferdi can decide whether to write it first.

## Writing a new module

- File `references/domain-checklists/<topic>.md`, frontmatter `type: reference`, `name: domain-checklist-<topic>`.
- Domain-neutral wording; examples use generic terms.
- Numbered sections of checklist items. Mark items that must be answered before system design with **(blocking)**.
- End every section with a "Default proposal" that becomes the proposed answer in the client question.
- Add the module to the table above and to the `depends_on` of `skills/domain-discovery/SKILL.md`.
