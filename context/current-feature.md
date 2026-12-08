# Current Feature

**Stats & Sidebar**: load the dashboard stats from the database instead of `src/lib/mock-data.ts`, and show the system item types and the user's real collections in the sidebar.

## Status

Completed

## Goals

- Display the stats from database data, keeping the current design and layout
- Display the item types in the sidebar with their icons, linking to `/items/[typename]`
- Add a "View all collections" link under the sidebar's collections list that goes to `/collections`
- Keep the star icons for favorite collections; for recent collections, show a coloured circle based on the collection's most-used item type
- Add the database functions to `src/lib/db/items.ts`, using `src/lib/db/collections.ts` as a reference

## Notes

- Spec: `context/stats-sidebar-spec.md`
- `src/lib/db/items.ts` already exists from v0.8 (`getPinnedItems`, `getRecentItems`, `getItemStats`), so the new functions go into that file.
- The stats cards already load from the database (v0.7 / v0.8). Check that no stats still come from mock data.
- The sidebar and user area are still on mock data.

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
| v0.8 | **Dashboard items** | The dashboard's pinned items, 10 most recently updated items and the Items / Favorite items stats now load from the database instead of mock data, keeping the existing design. `src/lib/db/items.ts` has `getPinnedItems`, `getRecentItems` and `getItemStats`, each fetching an item with its type name and tags in one Prisma query, mapped to `ItemSummary` in `src/types/items.ts`. Item cards take their icon and border colour from the item's type name. The pinned section is hidden when nothing is pinned, and recent items show "No items yet." when empty. The mock-based item helpers were removed from `src/lib/items.ts`, which now only holds formatting helpers. The sidebar and user area are still on mock data. |
| v0.9 | **Stats & Sidebar** | The sidebar's item types and collections now load from the database instead of mock data. `getSidebarItemTypes` in `src/lib/db/items.ts` returns the 7 system types in `SYSTEM_ITEM_TYPES` order with the user's item count for each, linking to `/items/[slug]` with their icons and PRO badges. `getSidebarCollections` in `src/lib/db/collections.ts` returns favorite collections (shown with a star) and the 5 most recently active non-favorite collections (shown with a dot coloured by their most-used type), reusing `getRecentCollections` with a new `excludeFavorites` option. A "View all collections" link under the list goes to `/collections`. The layout fetches this in a new server component, `SidebarNav`, passed into the client `AppSidebar` and streamed in behind a skeleton. The seed now marks React Patterns and AI Workflows as favorites. The unused mock helpers in `src/lib/collections.ts` were deleted. The dashboard stats already came from the database. The user area is still on mock data. |
