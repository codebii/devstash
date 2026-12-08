"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { getItemTypeStyle } from "@/lib/item-type-styles";
import type { SidebarItemType } from "@/types/items";

interface SidebarTypesNavProps {
  types: SidebarItemType[];
}

function toLabel(slug: string): string {
  return slug.charAt(0).toUpperCase() + slug.slice(1);
}

export function SidebarTypesNav({ types }: SidebarTypesNavProps) {
  const pathname = usePathname();
  const { setOpenMobile } = useSidebar();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Types</SidebarGroupLabel>
      <SidebarMenu>
        {types.map((type) => {
          const href = `/items/${type.slug}`;
          const { icon: Icon, textClass } = getItemTypeStyle(type.name);

          return (
            <SidebarMenuItem key={type.id}>
              <SidebarMenuButton
                isActive={pathname === href}
                render={<Link href={href} onClick={() => setOpenMobile(false)} />}
              >
                <Icon className={textClass} />
                <span>{toLabel(type.slug)}</span>
                {type.pro && (
                  <Badge variant="outline" className="h-4 px-1.5 text-[10px] tracking-wide">
                    PRO
                  </Badge>
                )}
              </SidebarMenuButton>
              <SidebarMenuBadge className="text-muted-foreground">{type.itemCount}</SidebarMenuBadge>
            </SidebarMenuItem>
          );
        })}
      </SidebarMenu>
    </SidebarGroup>
  );
}
