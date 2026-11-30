# Choosing a stack

The profiles below are suggestions, not a closed list. A stack Ferdi names is used as named, even without a profile; an existing codebase keeps its stack unless Ferdi asks to change it (ADR-0059).

Use this to propose options when the project input does not name a stack. The recommendation is a proposal for Ferdi, with reasons taken from the input. Ferdi decides.

## The three profiles

| Stack id | Profile | Shape | Starter |
| --- | --- | --- | --- |
| `laravel-inertia-react` | A, `references/architecture/laravel-inertia-react.md` | One deployable: Laravel serves React pages through Inertia | `starters/laravel-inertia-react` |
| `nextjs-go` | B, `references/architecture/nextjs-go.md` | Two deployables: Next.js web app + Go JSON API | `starters/nextjs-go` |
| `nextjs-express` | C, `references/architecture/nextjs-express.md` | Two deployables: Next.js web app + Express JSON API in TypeScript | `starters/nextjs-express` |

## Signals from the input

| Signal in the input | Points to | Why |
| --- | --- | --- |
| Shared hosting, or a small budget with one server and no Docker | A | Profile A runs on shared hosting (queue through cron, file or database cache); B and C need a VPS or containers |
| Mostly admin screens, forms, and tables for one organisation; one developer | A | One codebase, one deploy, server-side authorization close to the pages |
| A mobile app or a third party consumes the same API from the start | B or C | The JSON API is the product's core; in A a token API is added only when kickoff asks for it |
| Heavy realtime (live scores, chat, dashboards pushing updates) or high request volume | B | Go handles WebSocket/SSE and concurrency in one service with modest memory |
| The team writes TypeScript only and wants one language end to end | C | Same contract and web app as B, API in TypeScript |
| An existing backend or database the project must keep | The profile matching it | Rewriting a working backend is a scope decision for the client |

## How to recommend

1. Pick the profile with the most signals. When signals conflict (shared hosting and heavy realtime), say so and ask which matters more.
2. Write two or three reasons, each quoting the input.
3. Name what the choice costs: for example "B butuh VPS atau Docker", "A: API untuk mobile ditambah nanti".
4. Ask Ferdi to confirm. Record the answer in `input.md` under "Stack" as a reply from Ferdi.

Never recommend a stack that is not in the table. A stack without a profile needs a new profile and starter in the workbench first; report that to Ferdi.
