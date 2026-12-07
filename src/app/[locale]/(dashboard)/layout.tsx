import { AppSidebar } from "@/components/app-sidebar";
import AppSidebarHeader from "@/components/app-sidebar-header";
import { DashboardShell } from "@/components/dashboard-shell";
import { FloatingDocsButton } from "@/modules/docs/components/FloatingDocsButton";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { BreadcrumbProvider } from "@/context/BreadcrumbContext";
import { ChurchScopeProvider } from "@/modules/church-scope/context";
import { ChurchScopeGate } from "@/modules/church-scope/components/church-scope-gate";
import { cookies } from "next/headers";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  return (
    <ChurchScopeProvider>
      <BreadcrumbProvider>
        <SidebarProvider defaultOpen={defaultOpen}>
          <DashboardShell>
            <AppSidebar />
            <SidebarInset>
              <AppSidebarHeader />
              <div className="flex flex-1 flex-col gap-4 p-4 min-w-0">
                <ChurchScopeGate>{children}</ChurchScopeGate>
              </div>
              <FloatingDocsButton />
            </SidebarInset>
          </DashboardShell>
        </SidebarProvider>
      </BreadcrumbProvider>
    </ChurchScopeProvider>
  );
}

