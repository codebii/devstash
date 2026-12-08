import { prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { ItemStats, ItemSummary } from "@/types/items";

const ITEM_SUMMARY_SELECT = {
  id: true,
  title: true,
  description: true,
  content: true,
  url: true,
  fileName: true,
  fileSize: true,
  language: true,
  isFavorite: true,
  isPinned: true,
  updatedAt: true,
  itemType: { select: { name: true } },
  tags: { select: { name: true }, orderBy: { name: "asc" } },
} satisfies Prisma.ItemSelect;

type ItemSummaryRow = Prisma.ItemGetPayload<{ select: typeof ITEM_SUMMARY_SELECT }>;

function toItemSummary({ itemType, tags, updatedAt, ...item }: ItemSummaryRow): ItemSummary {
  return {
    ...item,
    typeName: itemType.name,
    tags: tags.map((tag) => tag.name),
    updatedAt: updatedAt.toISOString(),
  };
}

// All of the user's pinned items, most recently updated first.
export async function getPinnedItems(userId: string): Promise<ItemSummary[]> {
  const rows = await prisma.item.findMany({
    where: { userId, isPinned: true },
    select: ITEM_SUMMARY_SELECT,
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
  });

  return rows.map(toItemSummary);
}

// The user's most recently updated items.
export async function getRecentItems(userId: string, limit: number): Promise<ItemSummary[]> {
  const rows = await prisma.item.findMany({
    where: { userId },
    select: ITEM_SUMMARY_SELECT,
    orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
    take: limit,
  });

  return rows.map(toItemSummary);
}

export async function getItemStats(userId: string): Promise<ItemStats> {
  const [total, favorites] = await Promise.all([
    prisma.item.count({ where: { userId } }),
    prisma.item.count({ where: { userId, isFavorite: true } }),
  ]);

  return { total, favorites };
}
