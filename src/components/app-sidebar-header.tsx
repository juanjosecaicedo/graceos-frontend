"use client";

import { useAuth } from "@/context/auth-context";
import { NotificationCenter } from "@/modules/notifications/components/notification-center";
import { ChatDrawer } from "@/modules/chat/components/chat-drawer";
import { AssistantButton } from "@/modules/ai-assistant/components/assistant-button";
import { Separator } from "./ui/separator";
import { SidebarTrigger } from "./ui/sidebar";
import { RenderBreadcrumb } from "./render-breadcrumb";
import { ThemeToggle } from "./theme-toggle";
import { PageSearch } from "./page-search";

export default function AppSidebarHeader() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-20 flex h-14 shrink-0 items-center gap-2 rounded-t-[inherit] border-b bg-background/85 px-4 backdrop-blur">
      {user ? (
        <>
          <SidebarTrigger className="-ml-1 size-10 lg:size-8" />
          <Separator orientation="vertical" className="mr-2 h-4 data-vertical:self-center" />
          <RenderBreadcrumb />
        </>
      ) : null}
      <div className="ml-auto flex items-center gap-2">
        {user && (
          <>
            <PageSearch />
            <AssistantButton />
            <ChatDrawer />
            <NotificationCenter />
          </>
        )}
        <ThemeToggle />
      </div>
    </header>
  );
}
