# Current Feature

**Dashboard Collections.** Replace the mock collection data in the dashboard's main area with real data from the Neon database through Prisma. The "Recent collections" section keeps showing 6 cards and keeps its current look.

## Status

Completed

## Goals

- Create `src/lib/db/collections.ts` with the data-fetching functions
- Fetch collections directly in the dashboard's server component, not from `src/lib/mock-data.ts`
- Derive each collection card's border colour from the item type it holds most of
- Show small icons of every item type in the collection
- Keep the current design (see `context/design-screenshots/` if needed)
- Update the collection stats in the dashboard header (Collections, Favorite collections) to use database counts

## Notes

- Spec: `context/dashboard-collections-spec.md`
- **Out of scope:** don't switch the items to the database yet. Pinned items, recent items and the item stats stay on mock data for now, and so does the sidebar.
- **No auth yet:** there's no signed-in user, so fetch the demo user's data (`demo@devstash.io`, from the seed) until auth exists. Keep the `userId` filter on every query so it's ready for real users.
- `src/lib/db.ts` (the Prisma client) already exists. A `src/lib/db/` folder can sit beside it; `@/lib/db` still resolves to `db.ts`.
- `CollectionCard` currently takes a `MockCollection` and looks up types by mock IDs (`getItemType`). It needs a type that matches the database data. Type styles come from `getItemTypeStyle(name)`, so map by type name.
- "Most-used type" means the item type with the most items in the collection. Seeded collections have no `defaultTypeId`, so an empty collection falls back to the neutral style.
- "Recent" collections are ordered by their most recently updated item, as with the mock data. Use the collection's own `updatedAt` when it has no items.
- Fetch counts per type in one query per page, not one per card (avoid N+1).
- No schema change is needed, so no migration.

## History

<!-- Keep this updated. Earliest to latest -->

| Version | Title | Description |
:---: | :---: | :---
| v0.1 | **Initial setup** | Next.js 16 project created with Create Next App (React 19, TypeScript, Tailwind CSS v4, ESLint). Added `CLAUDE.md`, `AGENTS.md` and the `context/` docs. |
| v0.2 | **Dashboard UI Phase 1** | Initialised shadcn/ui (`base-nova`; button, input, kbd). Added `/dashboard` in an `(app)` route group with a shared layout: sidebar and main placeholders plus a display-only top bar (search + New item). Dark mode by default, with a slightly cool dark palette and Geist fonts fixed. |
| v0.3 | **Dashboard UI Phase 2** | Added a collapsible sidebar using shadcn's `Sidebar` component (avatar, badge, sheet and tooltip came with it). It's a drawer on mobile and toggled by a hamburger button in the top bar or ⌘B. It holds Dashboard / Favorites / Recently used links, item types linking to `/items/[type]` with coloured icons, counts and PRO badges, favorite and recent collections with dots coloured by their main type, and a user area at the bottom. Rewrote the `use-mobile` hook with `useSyncExternalStore` so it passes lint, and moved the Next.js dev badge to bottom-right. The open/closed state isn't saved yet. |
| v0.4 | **Dashboard UI Phase 3** | Built the dashboard main area from mock data: a header with 4 stats cards (items, collections, favorite items, favorite collections), pinned items, the 6 most recently active collections with a "View all" link, and the 10 most recently updated items. Item cards have a border coloured by type and show a code preview, link hostname or file name and size, tags and a relative time. Collection cards are tinted by their main type and show a count per type. Added shadcn's `card`. All server components; the pinned and recent sections render per request behind skeletons because their relative times use the current time (`cacheComponents` is on). |
| v0.5 | **Database setup** | Set up Neon Postgres with Prisma 7.10 (pinned to v7) and the `@prisma/adapter-neon` driver adapter. Added the initial schema (Auth.js models, items, item types, collections, tags, with indexes and cascade deletes) and the `init` migration. `prisma.config.ts` loads `.env` with dotenv and gives the CLI the direct `DATABASE_URL_UNPOOLED`; the app client in `src/lib/db.ts` uses the pooled `DATABASE_URL`. The client generates to `src/generated/prisma` (git-ignored) on `postinstall`. Added `SYSTEM_ITEM_TYPES` and an idempotent seed for the 7 system types (`npx prisma db seed`), plus `npm run db:test` to check both connections, migrations, seed data and cascades. Schema changes always go through migrations, never `db push`. |
| v0.6 | **Seed data** | Rewrote `prisma/seed.ts` to seed sample data from `seed-spec.md`: the 7 system item types, a demo user (`demo@devstash.io` / `12345678`, hashed with `bcryptjs` at 12 rounds, not Pro, email verified) and 5 collections with 18 items (React Patterns, AI Workflows, DevOps, Terminal Commands, Design Resources), with real URLs for links. Sample content lives in `prisma/seed-data.ts`. Reruns are safe: the demo user is upserted by email and their collections and items are replaced in one transaction, so anything added as the demo user is reset by the next seed. No tags, favourites or pins are seeded. `npm run db:test` now also checks the demo data against the seed data and prints each collection and item. |
| v0.7 | **Dashboard collections** | The dashboard's "Recent collections" section and the Collections / Favorite collections stats now load from the database instead of mock data, keeping the existing design. `src/lib/db/collections.ts` has `getRecentCollections`, which uses 2 raw SQL queries through Prisma: one for the 6 most recently active collections (ordered by latest item update) with item counts, one for per-type counts across all of them. It also has `getCollectionStats`. Each card's border comes from its most-used item type (neutral when empty) and it shows an icon and count for every type it holds. Until auth exists, `getCurrentUserId` in `src/lib/db/users.ts` returns the demo user and defers to request time. The stats and collections stream in behind skeletons. Items, item stats and the sidebar are still on mock data. |
