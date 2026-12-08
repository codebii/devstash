import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { Clock, Pin } from "lucide-react";

import { CollectionCard } from "@/components/dashboard/CollectionCard";
import { DashboardSection } from "@/components/dashboard/DashboardSection";
import { ItemCard } from "@/components/dashboard/ItemCard";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollectionStats, getRecentCollections } from "@/lib/db/collections";
import { getItemStats, getPinnedItems, getRecentItems } from "@/lib/db/items";
import { getCurrentUserId } from "@/lib/db/users";

const DASHBOARD_COLLECTIONS_LIMIT = 6;
const DASHBOARD_RECENT_ITEMS_LIMIT = 10;
const CARD_GRID = "grid gap-4 md:grid-cols-2";

function CardGridSkeleton({ count }: { count: number }) {
  return (
    <div className={CARD_GRID}>
      {Array.from({ length: count }, (_, index) => (
        <Skeleton key={index} className="h-52 rounded-xl" />
      ))}
    </div>
  );
}

function StatsCardsSkeleton() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-19 min-w-32 rounded-xl" />
      ))}
    </div>
  );
}

// Relative timestamps depend on the current time, so these sections render per request.
async function getRequestTime(): Promise<number> {
  await connection();
  return Date.now();
}

async function PinnedItems() {
  const userId = await getCurrentUserId();
  const [now, items] = await Promise.all([getRequestTime(), getPinnedItems(userId)]);

  if (items.length === 0) return null;

  return (
    <DashboardSection title="Pinned" icon={Pin}>
      <div className={CARD_GRID}>
        {items.map((item) => (
          <ItemCard key={item.id} item={item} now={now} />
        ))}
      </div>
    </DashboardSection>
  );
}

async function RecentItems() {
  const userId = await getCurrentUserId();
  const [now, items] = await Promise.all([
    getRequestTime(),
    getRecentItems(userId, DASHBOARD_RECENT_ITEMS_LIMIT),
  ]);

  return (
    <DashboardSection title="Recent items" icon={Clock}>
      {items.length === 0 ? (
        <p className="text-muted-foreground">No items yet.</p>
      ) : (
        <div className={CARD_GRID}>
          {items.map((item) => (
            <ItemCard key={item.id} item={item} now={now} />
          ))}
        </div>
      )}
    </DashboardSection>
  );
}

async function DashboardStats() {
  const userId = await getCurrentUserId();
  const [itemStats, collectionStats] = await Promise.all([
    getItemStats(userId),
    getCollectionStats(userId),
  ]);

  return (
    <StatsCards
      stats={[
        { label: "Items", value: itemStats.total },
        { label: "Collections", value: collectionStats.total },
        { label: "Favorite items", value: itemStats.favorites },
        { label: "Favorite collections", value: collectionStats.favorites },
      ]}
    />
  );
}

async function RecentCollections() {
  const userId = await getCurrentUserId();
  const collections = await getRecentCollections(userId, DASHBOARD_COLLECTIONS_LIMIT);

  if (collections.length === 0) {
    return <p className="text-muted-foreground">No collections yet.</p>;
  }

  return (
    <div className={CARD_GRID}>
      {collections.map((collection) => (
        <CollectionCard key={collection.id} collection={collection} />
      ))}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-10">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Everything you&apos;ve stashed, in one place.</p>
        </div>
        <Suspense fallback={<StatsCardsSkeleton />}>
          <DashboardStats />
        </Suspense>
      </div>

      <Suspense fallback={<CardGridSkeleton count={2} />}>
        <PinnedItems />
      </Suspense>

      <DashboardSection
        title="Recent collections"
        action={
          <Link href="/collections" className="text-sm text-muted-foreground hover:text-foreground">
            View all
          </Link>
        }
      >
        <Suspense fallback={<CardGridSkeleton count={DASHBOARD_COLLECTIONS_LIMIT} />}>
          <RecentCollections />
        </Suspense>
      </DashboardSection>

      <Suspense fallback={<CardGridSkeleton count={4} />}>
        <RecentItems />
      </Suspense>
    </div>
  );
}
