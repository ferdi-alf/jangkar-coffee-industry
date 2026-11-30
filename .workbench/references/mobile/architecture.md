---
name: mobile-architecture
type: reference
scope: global
version: 0.1.1
status: draft
description: Choosing a mobile app architecture by the project's real complexity - layered UI and data with an optional domain layer, MVVM with unidirectional data flow, feature-first folders, use cases only when logic is shared or complex, offline-first when the app must work without a network - with a selection table per kind of app and the anti-patterns of both too little and too much structure.
depends_on: [mobile-state-continuity, api-contract]
stacks: []
verification: "Given a simple catalog app and a field app that must work offline, a weaker model picks different structures and explains which layers each needs and which it skips"
---

# Mobile architecture

The official guides of Flutter and Android agree on a baseline: separate the UI from the data, let data flow one way, keep state in a state holder, and add a domain layer only when the logic needs it. Structure grows with real complexity; it is never copied in full from a template.

## Baseline

| Layer | Holds | Talks to |
| --- | --- | --- |
| UI: View | Widgets or components; renders state, sends user events | Its ViewModel only |
| UI: ViewModel (state holder) | Screen state, commands, formatting for display | Repositories (or use cases) |
| Domain (optional) | Use cases with business logic shared by several screens | Repositories |
| Data: Repository | The source of truth for one kind of data; caching, retries, mapping API to models | Services |
| Data: Service | One external source: the HTTP API, local database, secure storage, platform APIs | Nothing above it |

- **Unidirectional data flow:** events go up (View to ViewModel to Repository), state comes down. The View never calls a service.
- **Models are immutable** and separate from API payloads; repositories map between them.
- **Dependency injection** at the app root (Flutter `provider`, Android Hilt or manual DI, React context); no global singletons reached from widgets.

## Folders: feature-first

```
lib/ (or src/)
  ui/<feature>/        view + view model per screen
  domain/models/       shared immutable models
  data/repositories/   one per kind of data
  data/services/       api client, storage, platform
  routing/             routes, guards, deep links
  config/              flavors, environment, dependencies
```

Large apps split features into packages or modules with explicit boundaries (auth, orders, messaging, payments) once several people work in parallel or build times hurt.

## Choosing

| App | Start with |
| --- | --- |
| A few screens, read mostly (catalog, profile, info) | Baseline without a domain layer; one repository per resource |
| Business app with many features and roles | Feature-first folders, ViewModels, repositories, tests at the repository and ViewModel boundary; permissions from the server (`references/backend/role-scoped-data.md`) |
| Social, chat, or media | Baseline plus strong navigation and state continuity (`mobile-navigation`, `mobile-state-continuity`), media lifecycle in its own service, realtime through a repository |
| Finance or payments | Domain layer for money rules, server-side validation, secure storage, audit trail, stricter tests; no business decision computed only on the device |
| Must work offline (field work, inventory) | Local database as the source of truth, a sync service with a conflict policy and retry semantics, repositories that read local first |

## Mistakes in both directions

- **Too little:** all logic in one widget or screen file; API calls from the View; state scattered in globals; untestable screens.
- **Too much:** a use case per button that only forwards a call; interfaces with a single implementation everywhere; five layers for a two-screen app.
- **Wrong source of truth:** the device decides prices, permissions, or balances that the server must own.

Platform adapters: the `mobile-flutter` reference (starter D) and the `mobile-react-native` reference (starter E). A synced project has the one for its platform.
