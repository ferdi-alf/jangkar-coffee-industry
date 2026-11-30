---
name: external-resources
type: rule
scope: global
version: 0.1.0
status: draft
description: How the AI uses anything from outside the project (APIs, data, assets, hosted services) and its secrets - fetch what is public and free, stop and tell Ferdi when access, an account, money, terms, or user data are involved, offer options with one recommendation, keep keys only in .env files, and list every service in docs/external-services.md.
depends_on: [security-baseline, dependency-currency]
stacks: []
verification: "Every outside service the project uses has a row in docs/external-services.md with its env key names, cost, and status; .env.example lists the keys without values; no secret value appears in git, docs, logs, tests, chat replies, or public env variables"
---

# External resources and secrets

Projects lean on things the team does not own: payment gateways, email and WhatsApp senders, maps, storage, public datasets, icon sets, fonts. The AI finds and wires them, but it never signs up, pays, accepts terms, or hands out data on Ferdi's behalf, and it keeps every key out of the code.

## What the AI may take on its own

Use without asking when all of these hold:

- it is public: official documentation, an open dataset, an open API without a key, a package from the registry, a font or icon set;
- no account, key, payment, or acceptance of terms is needed;
- the license allows the use (MIT, Apache-2.0, BSD, ISC, CC BY, OFL, public domain) and its attribution is recorded where the license asks;
- no personal data of users leaves the system.

Packages also follow `skills/search-first/SKILL.md` and `rules/global/dependency-currency.md`. Record the source and license of datasets and assets in the commit message and, when they ship with the product, in `docs/external-services.md` or the asset's folder.

## When the AI stops and tells Ferdi

Stop before using a resource that needs any of:

- an account or a sign-up;
- an API key, token, client secret, or webhook secret;
- payment, a paid plan, or a card on file, including free tiers that ask for one;
- accepting terms of service or a data processing agreement;
- sending user data (names, phone numbers, emails, locations, files) to the provider.

Tell Ferdi in one short block: what the resource is, what the feature needs it for, what Ferdi must do (create the account, choose the plan, get the key), the cost and its driver (per message, per request, per GB), and the alternatives. Record it in `docs/external-services.md` with status `menunggu Ferdi` and continue with the parts that do not depend on it. Build against a fake or a test mode until the key arrives.

## Several options

When more than one provider or resource fits, present two to four options and one recommendation:

| Compare | Examples |
| --- | --- |
| Cost and its driver | per transaction, per message, monthly minimum, free tier limits |
| Limits | rate limits, quotas, payload or file size |
| Region and latency | data center near the users (Indonesia: Jakarta or Singapore) |
| Fit with the stack | official SDK for PHP, Go, or Node; webhook support; test mode |
| Lock-in | how hard it is to leave; standard protocols (SMTP, S3 API) |
| Data and compliance | where data is stored; what the provider may do with it |
| Maturity | maintained, documented, used by others in the market |

The recommendation names the reason in one sentence and what would change the choice. A choice that shapes the system (payment gateway, database host, auth provider) becomes an ADR in `docs/decisions/`; class B rules apply when the client pays for it (`templates/system-design.md`, "Layanan berbayar pihak ketiga").

## Secrets

1. **Where keys live.** Each app keeps its secrets in its own `.env` (never committed). The AI adds the key names, without values, to `.env.example` and to `.env` of the app that uses them, with a comment naming the service, and lists them in `docs/external-services.md`.
2. **How Ferdi gives a value.** Ferdi fills `.env` directly, or pastes the value in the chat. When a value arrives in the chat, the AI writes it into the right `.env` only and confirms with the key name, never the value. It does not repeat the value in replies, commit messages, documents, logs, test fixtures, or screenshots.
3. **Never public.** A secret never goes into a variable the browser can read (`VITE_*`, `NEXT_PUBLIC_*`), into frontend code, or into a URL query string.
4. **Test and live are separate.** Local and staging use test or sandbox keys; live keys exist only on the production server. Names show which is which when the provider has both (`MIDTRANS_SERVER_KEY` holds the sandbox key locally).
5. **Production.** Ferdi sets production secrets in the hosting panel or server environment. The AI lists the names and where they go (`references/architecture/hosting-capabilities.md`), never the values.
6. **Leaks.** A secret that reached git, a log, or a shared document is rotated at the provider, then removed. Removing it from history alone is not enough.
7. **Config fails fast.** Apps validate required keys at start (starter B and C config, Laravel config with explicit `env()` defaults only for non-secrets) and name the missing key without printing values.

## Limits

- The AI never creates accounts, enters payment details, or accepts terms on a provider's site; Ferdi does those steps.
- The AI never copies a secret from one project to another, or from a provider dashboard it can see, into code.
- Webhook endpoints verify the provider's signature before trusting the payload (`references/backend/security-checklist.md`).
