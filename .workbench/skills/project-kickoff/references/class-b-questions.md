# Class B questions

Ask all 9 decisions (1, 2, 3a, 3b, 4–6, 7a, 7b) at kickoff unless the input already answers them, plus group 8 when a mobile app is in scope. They are expensive to change later. Phrase each one for the client (no jargon) and keep the technical reason in "Kenapa ditanyakan".

Each topic below may need more than one question (one question per ID). Use the **Proposed default** as the "Usulan jawaban", adapted to the input, and make it complete (name the roles, the time zone, the currency). All class B questions are blocking before system design.

## 1. Roles and permissions

- **Ask:** Does the client need to add roles or change what each role may do without a developer?
- **Also ask:** Can one person hold more than one role?
- **Maps to the role model tier:**

| Tier | When | Implementation |
| --- | --- | --- |
| 1 | Roles are fixed, one role per user | Enum column on `users`, permissions in code |
| 2 | Roles are fixed, a user may have several | `roles` table + pivot, permissions in code |
| 3 | Client creates roles or edits permissions | Roles and permissions in the database, managed through an admin UI |

- **Proposed default:** tier 1 when roles are fixed and few; tier 2 when multi-role is needed; tier 3 only when the client explicitly needs to manage roles.

## 2. Tenancy

- **Ask:** Is the system used by one organization, or by several organizations that must not see each other's data?
- **Proposed default:** single organization unless the input mentions several branches, units, or customers that need separation.

## 3a. Record identity

- **Ask:** May record numbers be visible and sequential in links (for example `/nasabah/15`)? Will data ever be merged from several places or exposed to other apps?
- **Proposed default:** auto-increment IDs when links are internal only; UUID when IDs appear in public links or external APIs.

## 3b. Deletion policy

- **Ask:** When data is deleted, must it be recoverable or kept for history and audit? Which kinds of data?
- **Proposed default:** soft delete for records with financial or legal history; permanent delete for drafts and temporary data. Name the record kinds in each group.

Identity and deletion are separate decisions in the brief: a client often answers one and not the other.

## 4. Login and mobile API

- **Ask:** How do users log in (email and password, Google, OTP via WhatsApp/SMS)? Will a mobile app use this system now or later?
- **Proposed default:** email and password with "Ingat saya" and rate limiting; no mobile API unless mobile is in scope.

## 5. Time zone

- **Ask:** Does everything happen in one time zone, or does each record follow its own location (for example events in several cities)?
- **Proposed default:** one project time zone (for Indonesia usually `Asia/Jakarta`). Storage is UTC regardless (class A).

## 6. Currency and languages

- **Ask:** Which currencies are used? Which languages must the interface and content support, and which language is mandatory when entering content?
- **Proposed default:** one currency (IDR) stored as integer; Indonesian mandatory, English optional only when the input mentions it.

## 7a. Hosting and server capabilities

- **Ask:** Where will the system run (shared hosting with the provider and plan, a VPS, a PaaS, or not decided)? Can that server run Docker, a process that stays on (queue worker, WebSocket), and Redis? Which PHP or Node.js version does it offer? Who sets up the server and deploys? Is there a budget for managed services? One question per ID.
- **Why it matters:** decides cache (file/database vs Redis), queue (database + cron vs worker), realtime (polling or Pusher/Ably on shared hosting; Reverb or WebSocket only with long-running processes), whether the Go or Express API can run at all, and whether Docker Compose is a production option. `references/architecture/hosting-capabilities.md` has the capability table per hosting class.
- **Proposed default:** shared hosting for small Laravel projects without realtime needs; a VPS with Docker when realtime, heavy queues, or Next.js + Go/Express are required.

## 7b. Database location

- **Ask:** Where does the database live: on the same server as the app, or a managed database (Supabase, Neon, or another)? Who pays for it, and in which region?
- **Why it matters:** decides the connection setup (pooler, SSL), backups and restore, cost, and latency. A managed Postgres is used as plain Postgres unless an ADR adopts its auth, storage, or realtime (`references/architecture/hosting-capabilities.md`).
- **Proposed default:** the same server (MySQL on shared hosting for Laravel, Postgres on the VPS for Next.js + Go or Express); a managed Postgres near the users (Jakarta or Singapore) when the client prefers not to run a database.

## 8. Mobile app (only when a mobile app is in scope)

Ask this group only when the input or answer 4 puts a mobile app in scope now. A mobile app "later" is recorded as a note in the brief, not asked in detail.

- **Ask:** Which platform and targets (Android, iOS, or both; phones only or tablets too)? Must the app work without a connection, and which tasks (read only, or also create and edit for later sync)? Are push notifications needed, and for what? Which device features (camera, location, files, biometrics)? How is it distributed (Play Store, App Store, internal or enterprise only)? Who owns the store accounts? One question per ID.
- **Why it matters:** decides the mobile starter (`--mobile flutter` or `--mobile react-native`), the offline and sync design (`references/mobile/architecture.md`), the permissions and privacy text the stores require, the release pipeline, and whether iOS needs a Mac in the build chain. The mobile app talks to the same JSON API as the web (`references/backend/api-contract.md`) through the token routes every backend starter serves (`/auth/token`, refresh, revoke, `/auth/me`).
- **Proposed default:** Flutter for Android and iOS phones (React Native with Expo when the team works in TypeScript), online only with clear offline and retry states, no push in the first release, no device features unless a feature needs them, store distribution with accounts owned by the client.
