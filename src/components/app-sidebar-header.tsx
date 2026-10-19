"use client";

import { useAuth } from "@/context/auth-context";
import { NotificationCenter } from "@/modules/notifications/components/notification-center";
import { ChatDrawer } from "@/modules/chat/components/chat-drawer";
import { Separator } from "./ui/separator";
import { SidebarTrigger } from "./ui/sidebar";
import { RenderBreadcrumb } from "./render-breadcrumb";
import { ThemeToggle } from "./theme-toggle";

export default function AppSidebarHeader() {
  const { user } = useAuth();

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
      <div className="flex items-center gap-2 px-4">
        {user ? (
          <>
            <SidebarTrigger className="-ml-1" />
            <Separator orientation="vertical" className="mr-2 h-4" />
            <RenderBreadcrumb />
          </>
        ) : null}
      </div>
      <div className="ml-auto flex items-center gap-2 px-4">
        {user && (
          <>
            <ChatDrawer />
            <NotificationCenter />
          </>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}

