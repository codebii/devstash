import { SidebarCollectionsNav } from "@/components/layout/SidebarCollectionsNav";
import { SidebarTypesNav } from "@/components/layout/SidebarTypesNav";
import { SidebarGroup } from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { getSidebarCollections } from "@/lib/db/collections";
import { getSidebarItemTypes } from "@/lib/db/items";
import { SYSTEM_ITEM_TYPES } from "@/lib/item-types";
import { getCurrentUserId } from "@/lib/db/users";

const SIDEBAR_RECENT_COLLECTIONS_LIMIT = 5;

export function SidebarNavSkeleton() {
  return (
    <SidebarGroup className="gap-2">
      <Skeleton className="mx-2 h-4 w-16" />
      {SYSTEM_ITEM_TYPES.map(({ name }) => (
        <Skeleton key={name} className="h-8 rounded-md" />
      ))}
    </SidebarGroup>
  );
}

// Item types and collections for the current user.
export async function SidebarNav() {
  const userId = await getCurrentUserId();
  const [types, collections] = await Promise.all([
    getSidebarItemTypes(userId),
    getSidebarCollections(userId, SIDEBAR_RECENT_COLLECTIONS_LIMIT),
  ]);

  return (
    <>
      <SidebarTypesNav types={types} />
      <SidebarCollectionsNav favorites={collections.favorites} recent={collections.recent} />
    </>
  );
}
