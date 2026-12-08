import { prisma } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import type {
  CollectionStats,
  CollectionSummary,
  CollectionTypeCount,
  SidebarCollection,
} from "@/types/collections";

interface CollectionRow {
  id: string;
  name: string;
  description: string | null;
  isFavorite: boolean;
  itemCount: number;
}

interface TypeCountRow {
  collectionId: string;
  typeName: string;
  count: number;
}

// Raw SQL because Prisma can't order by an aggregate of a relation.
// A collection's activity is its latest item update, or its own update when empty.
function findRecentCollectionRows(userId: string, limit: number, excludeFavorites = false) {
  return prisma.$queryRaw<CollectionRow[]>`
    SELECT c.id, c.name, c.description, c."isFavorite", COUNT(i.id)::int AS "itemCount"
    FROM "Collection" c
    LEFT JOIN "ItemCollection" ic ON ic."collectionId" = c.id
    LEFT JOIN "Item" i ON i.id = ic."itemId"
    WHERE c."userId" = ${userId} ${excludeFavorites ? Prisma.sql`AND NOT c."isFavorite"` : Prisma.empty}
    GROUP BY c.id
    ORDER BY GREATEST(c."updatedAt", MAX(i."updatedAt")) DESC, c.name
    LIMIT ${limit}`;
}

// Item counts per type for several collections in one query.
function findTypeCountRows(userId: string, collectionIds: string[]) {
  return prisma.$queryRaw<TypeCountRow[]>`
    SELECT ic."collectionId", t.name AS "typeName", COUNT(*)::int AS count
    FROM "ItemCollection" ic
    JOIN "Item" i ON i.id = ic."itemId"
    JOIN "ItemType" t ON t.id = i."itemTypeId"
    WHERE ic."collectionId" = ANY(${collectionIds}::text[]) AND i."userId" = ${userId}
    GROUP BY ic."collectionId", t.name
    ORDER BY count DESC, t.name`;
}

// The user's most recently active collections, with item counts per type (most-used first).
export async function getRecentCollections(
  userId: string,
  limit: number,
  { excludeFavorites = false } = {},
): Promise<CollectionSummary[]> {
  const rows = await findRecentCollectionRows(userId, limit, excludeFavorites);
  if (rows.length === 0) return [];

  const typeCountRows = await findTypeCountRows(userId, rows.map((row) => row.id));
  const typeCounts = new Map<string, CollectionTypeCount[]>();
  for (const { collectionId, typeName, count } of typeCountRows) {
    typeCounts.set(collectionId, [...(typeCounts.get(collectionId) ?? []), { typeName, count }]);
  }

  return rows.map((row) => ({ ...row, typeCounts: typeCounts.get(row.id) ?? [] }));
}

function toSidebarCollection({ id, name, typeCounts }: CollectionSummary): SidebarCollection {
  return { id, name, typeName: typeCounts[0]?.typeName ?? null };
}

// Favorite collections, plus the most recently active non-favorite collections.
export async function getSidebarCollections(
  userId: string,
  recentLimit: number,
): Promise<{ favorites: SidebarCollection[]; recent: SidebarCollection[] }> {
  const [favorites, recent] = await Promise.all([
    prisma.collection.findMany({
      where: { userId, isFavorite: true },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
    getRecentCollections(userId, recentLimit, { excludeFavorites: true }),
  ]);

  return {
    favorites: favorites.map((collection) => ({ ...collection, typeName: null })),
    recent: recent.map(toSidebarCollection),
  };
}

export async function getCollectionStats(userId: string): Promise<CollectionStats> {
  const [total, favorites] = await Promise.all([
    prisma.collection.count({ where: { userId } }),
    prisma.collection.count({ where: { userId, isFavorite: true } }),
  ]);

  return { total, favorites };
}
