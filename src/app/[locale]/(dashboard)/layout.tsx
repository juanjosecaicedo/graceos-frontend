import type React from "react"
import {SidebarInset, SidebarProvider, SidebarTrigger} from "@/components/ui/sidebar"
import {AppSidebar} from "@/components/app-sidebar"
import {Separator} from "@/components/ui/separator"
import {ThemeToggle} from "@/components/theme-toggle"
import {NotificationCenter} from "@/components/notification-center"
import {ProtectedRoute} from "@/components/auth/protected-route"
import {RenderBreadcrumb} from "@/components/RenderBreadcrumb";
import {BreadcrumbProvider} from "@/context/BreadcrumbContext";
import {FeedbackButton} from "@/modules/feedback/components/FeedbackButton";

export default function DashboardLayout({
                                          children,
                                        }: {
  children: React.ReactNode
}) {
  return (
    <>
      <ProtectedRoute>
        <BreadcrumbProvider>
          <SidebarProvider>
            <AppSidebar/>
            <SidebarInset>
              <header
                className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
                <div className="flex items-center gap-2 px-4">
                  <SidebarTrigger className="-ml-1"/>
                  <Separator orientation="vertical" className="mr-2 h-4"/>
                  <RenderBreadcrumb/>
                </div>
                <div className="ml-auto flex items-center gap-2 px-4">
                  <NotificationCenter/>
                  <ThemeToggle/>
                </div>
              </header>
              <div className="flex flex-1 flex-col gap-4 p-4 pt-0">{children}</div>
              <FeedbackButton />
            </SidebarInset>
          </SidebarProvider>
        </BreadcrumbProvider>
      </ProtectedRoute>
    </>
  )
}
