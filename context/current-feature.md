# Current Feature

**Seed Data.** Rewrite the seed script (`prisma/seed.ts`) to fill the database with sample data for development and demos: a demo user, the system item types, and 5 collections of items.

## Status

Completed

## Goals

- **Demo user**
  - Email `demo@devstash.io`, name `Demo User`
  - Password `12345678`, hashed with `bcryptjs` (12 rounds)
  - `isPro: false`, `emailVerified` set to the current date
- **System item types:** the 7 types (snippet, prompt, command, note, file, image, link) with their Lucide icons and colours, all `isSystem: true`, using the existing `SYSTEM_ITEM_TYPES`
- **Collections and items**, all owned by the demo user:

| Collection | Description | Items |
| --- | --- | --- |
| React Patterns | Reusable React patterns and hooks | 3 TypeScript snippets: custom hooks (useDebounce, useLocalStorage, etc.), component patterns (context providers, compound components), utility functions |
| AI Workflows | AI prompts and workflow automations | 3 prompts: code review, documentation generation, refactoring assistance |
| DevOps | Infrastructure and deployment resources | 1 snippet (Docker, CI/CD config), 1 command (deployment scripts), 2 links (real documentation URLs) |
| Terminal Commands | Useful shell commands for everyday development | 4 commands: Git operations, Docker commands, process management, package manager utilities |
| Design Resources | UI/UX resources and references | 4 links (real URLs): CSS/Tailwind references, component libraries, design systems, icon libraries |

## Notes

- Spec: `context/features/seed-spec.md`
- Overwrite the current `prisma/seed.ts`, which only seeds the system item types. Keep that part's find-then-update/create logic, because Prisma's `upsert` can't match a unique key containing the `null` `userId` of system types.
- The seed must be safe to rerun without creating duplicate users, collections or items.
- `bcryptjs` isn't installed yet.
- Text items use `contentType: "TEXT"` and store their body in `content`; links use `contentType: "URL"` and store the address in `url`.
- Prisma 7 doesn't run the seed automatically after migrations: run `npx prisma db seed`, then `npm run db:test` to check the database still passes.
- No schema change is needed, so no migration. Never use `db push`.

## History

<!-- Keep this updated. Earliest to latest -->

| Version | Title | Description |
:---: | :---: | :---
| v0.1 | **Initial setup** | Next.js 16 project created with Create Next App (React 19, TypeScript, Tailwind CSS v4, ESLint). Added `CLAUDE.md`, `AGENTS.md` and the `context/` docs. |
| v0.2 | **Dashboard UI Phase 1** | Initialised shadcn/ui (`base-nova`; button, input, kbd). Added `/dashboard` in an `(app)` route group with a shared layout: sidebar and main placeholders plus a display-only top bar (search + New item). Dark mode by default, with a slightly cool dark palette and Geist fonts fixed. |
| v0.3 | **Dashboard UI Phase 2** | Added a collapsible sidebar using shadcn's `Sidebar` component (avatar, badge, sheet and tooltip came with it). It's a drawer on mobile and toggled by a hamburger button in the top bar or ⌘B. It holds Dashboard / Favorites / Recently used links, item types linking to `/items/[type]` with coloured icons, counts and PRO badges, favorite and recent collections with dots coloured by their main type, and a user area at the bottom. Rewrote the `use-mobile` hook with `useSyncExternalStore` so it passes lint, and moved the Next.js dev badge to bottom-right. The open/closed state isn't saved yet. |
| v0.4 | **Dashboard UI Phase 3** | Built the dashboard main area from mock data: a header with 4 stats cards (items, collections, favorite items, favorite collections), pinned items, the 6 most recently active collections with a "View all" link, and the 10 most recently updated items. Item cards have a border coloured by type and show a code preview, link hostname or file name and size, tags and a relative time. Collection cards are tinted by their main type and show a count per type. Added shadcn's `card`. All server components; the pinned and recent sections render per request behind skeletons because their relative times use the current time (`cacheComponents` is on). |
| v0.5 | **Database setup** | Set up Neon Postgres with Prisma 7.10 (pinned to v7) and the `@prisma/adapter-neon` driver adapter. Added the initial schema (Auth.js models, items, item types, collections, tags, with indexes and cascade deletes) and the `init` migration. `prisma.config.ts` loads `.env` with dotenv and gives the CLI the direct `DATABASE_URL_UNPOOLED`; the app client in `src/lib/db.ts` uses the pooled `DATABASE_URL`. The client generates to `src/generated/prisma` (git-ignored) on `postinstall`. Added `SYSTEM_ITEM_TYPES` and an idempotent seed for the 7 system types (`npx prisma db seed`), plus `npm run db:test` to check both connections, migrations, seed data and cascades. Schema changes always go through migrations, never `db push`. |
