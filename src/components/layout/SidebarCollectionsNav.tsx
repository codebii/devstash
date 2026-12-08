"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Star } from "lucide-react";

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import { cn } from "@/lib/utils";
import type { SidebarCollection } from "@/types/collections";

interface SidebarCollectionsNavProps {
  favorites: SidebarCollection[];
  recent: SidebarCollection[];
}

interface CollectionLinkProps {
  collection: SidebarCollection;
  favorite: boolean;
}

function CollectionLink({ collection, favorite }: CollectionLinkProps) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();
  const href = `/collections/${collection.id}`;

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={pathname === href}
        render={<Link href={href} onClick={() => setOpenMobile(false)} />}
      >
        {!favorite && (
          <span
            aria-hidden="true"
            className={cn(
              "ml-1 size-2.5 shrink-0 rounded-full",
              getItemTypeStyle(collection.typeName ?? undefined).bgClass,
            )}
          />
        )}
        <span className="flex-1 truncate">{collection.name}</span>
        {favorite && <Star aria-label="Favorite" className="fill-yellow-400 text-yellow-400" />}
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

export function SidebarCollectionsNav({ favorites, recent }: SidebarCollectionsNavProps) {
  const { setOpenMobile } = useSidebar();

  return (
    <>
      {favorites.length > 0 && (
        <SidebarGroup>
          <SidebarGroupLabel>Favorite collections</SidebarGroupLabel>
          <SidebarMenu>
            {favorites.map((collection) => (
              <CollectionLink key={collection.id} collection={collection} favorite />
            ))}
          </SidebarMenu>
        </SidebarGroup>
      )}

      <SidebarGroup>
        <SidebarGroupLabel>Recent collections</SidebarGroupLabel>
        <SidebarMenu>
          {recent.map((collection) => (
            <CollectionLink key={collection.id} collection={collection} favorite={false} />
          ))}
        </SidebarMenu>
        <Link
          href="/collections"
          onClick={() => setOpenMobile(false)}
          className="mt-1 px-2 py-1.5 text-xs text-muted-foreground hover:text-foreground"
        >
          View all collections
        </Link>
      </SidebarGroup>
    </>
  );
}
