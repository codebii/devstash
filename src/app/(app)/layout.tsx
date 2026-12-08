import { Suspense } from "react";

import { AppSidebar } from "@/components/layout/AppSidebar";
import { SidebarNav, SidebarNavSkeleton } from "@/components/layout/SidebarNav";
import { TopBar } from "@/components/layout/TopBar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <SidebarProvider className="h-dvh overflow-hidden">
      <AppSidebar>
        <Suspense fallback={<SidebarNavSkeleton />}>
          <SidebarNav />
        </Suspense>
      </AppSidebar>

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">{children}</main>
      </div>
    </SidebarProvider>
  );
}
