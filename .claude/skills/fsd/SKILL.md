---
name: fsd
description: Feature Sliced Design architecture skill. Use when creating new files, components, features, or modules in this project. Apply when the user asks to add a feature, create a component, organize code, or when writing any new code that needs to be placed somewhere in the project structure.
user-invocable: false
---

# Feature Sliced Design (FSD) Architecture

This project uses Feature Sliced Design. Always follow these rules when creating or organizing code.

## Layer Hierarchy (top → bottom)

```
src/
├── app/        # Global setup: routing, providers, global styles, entry point
├── pages/      # Full page components, assembled from widgets/features/entities
├── widgets/    # Self-contained large UI blocks composed from features/entities
├── features/   # Reusable user interactions and business actions
├── entities/   # Business domain models (user, product, order, etc.)
└── shared/     # Project-agnostic utilities, UI kit, API clients, config
```

**Critical import rule**: a module can only import from layers **strictly below** it.

- `pages` → can import from `widgets`, `features`, `entities`, `shared`
- `features` → can import from `entities`, `shared`
- `entities` → can import from `shared` only
- `shared` → no imports from other layers

Cross-imports within the same layer are **forbidden** (except via `@x` notation on the `entities` layer).

## Slice Structure

Every layer (except `app` and `shared`) is split into **slices** by business domain:

```
features/
├── auth/
├── user-profile/
└── data-export/
```

Each slice has a **public API** — an `index.ts` that explicitly re-exports what other layers may use:

```
features/auth/
├── index.ts       ← public API, only file other layers import from
├── ui/
└── utils/
```

**Never import from inside a slice** (e.g. `features/auth/store.ts`). Always import from the slice root: `features/auth`.

## Segments (folders inside a slice or shared)

| Segment   | Contents                                |
| --------- | --------------------------------------- |
| `ui/`     | React components, styles, formatters    |
| `utils/`  | Helper utilities specific to this slice |
| `config/` | Constants, feature flags, configuration |

Segment names describe **purpose**, not essence. Avoid generic names like `components/`, `hooks/`, `types/` — use `ui/`, `utils/` instead.

## `shared` Layer

`shared` contains everything reusable and project-agnostic:

```
shared/
├── ui/           # Design system components (Button, Input, Modal…)
├── api/          # Base HTTP client, request helpers
├── utils/         # Generic utilities (date, format, validation…)
├── config/       # Environment variables, app-wide constants
└── routes/       # Route path constants
```

In `shared/ui` and `shared/utils`, create **separate index files per component** (not one barrel) to enable tree-shaking.

## Public API Rules

Each slice exposes a single `index.ts`:

```ts
// features/auth/index.ts
export { LoginForm } from "./ui/login-form";
export type { AuthUser } from "./types";
```

- List exports **explicitly** — never use `export *`
- Export only what other layers actually need
- Keep internals private

## Cross-entity imports (`@x` notation)

When an entity genuinely depends on another entity, use the `@x` notation instead of breaking the layer rule:

```
entities/order/@x/user.ts   ← order's public API for user-specific things
```

```ts
import { UserPreview } from "entities/order/@x/user";
```

Use sparingly — only on the `entities` layer.

## Deciding Where Code Lives

| Question                                                        | Answer      |
| --------------------------------------------------------------- | ----------- |
| Is it a full screen/route?                                      | `pages/`    |
| Is it a large self-contained block used across pages?           | `widgets/`  |
| Is it a user interaction or business action that can be reused? | `features/` |
| Is it a core business concept (user, order, product)?           | `entities/` |
| Is it generic and not tied to the project domain?               | `shared/`   |
| Is it global config, providers, or the app entry?               | `app/`      |

## File Naming Conventions

- Slice folders: `kebab-case` (e.g. `user-profile/`, `data-export/`)
- Component files: `kebab-case.tsx` (e.g. `login-form.tsx`)
- React components (exports): `PascalCase`
- Constants: `UPPER_SNAKE_CASE`

## Tech Stack Context

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
