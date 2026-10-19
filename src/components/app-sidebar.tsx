"use client";

import type * as React from "react";
import Image from "next/image";
import Link from "next/link";
import packageJson from "../../package.json";
import logo from "@/app/favicon-32x32.png";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { useAuth } from "@/context/auth-context";
import { useSettings } from "@/context/settings-context";
import { useTranslation } from "@/context/i18n-context";
import { useChatUnreadCount } from "@/modules/chat/hooks/useConversations";
import { NavMain } from "@/components/nav-main";
import { NavUser } from "@/components/nav-user";
import { navigationItems } from "@/components/navigation-items";

export { navigationItems };

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { user } = useAuth();
  const { get } = useSettings();
  const { locale, t } = useTranslation();
  const unreadChatCount = useChatUnreadCount();

  if (!user) return null;

  const name = get<string>("app_name");
  const logoApp = get<string>("app_logo");
  const l = (url: string) => `/${locale}${url}`;

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
            <SidebarMenuButton
              size="lg"
              asChild
              tooltip={name || t("sidebar.system_management")}
              className="group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
            >
              <Link href={l("/dashboard")}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg shrink-0">
                  {logoApp ? (
                    <Image
                      src={logoApp}
                      className="size-7 object-cover rounded-lg"
                      alt={name || t("sidebar.system_management")}
                      width={28}
                      height={28}
                    />
                  ) : (
                    <Image
                      src={logo.src}
                      alt={name || t("sidebar.system_management")}
                      className="size-7 object-contain"
                      width={28}
                      height={28}
                    />
                  )}
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate font-semibold">{name || ""}</span>
                  <span className="truncate text-xs text-muted-foreground">
                    v{packageJson.version}
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="group-data-[collapsible=icon]:overflow-y-auto group-data-[collapsible=icon]:overflow-x-hidden">
        <NavMain
          sections={navigationItems}
          badgeValues={{
            chat_unread: unreadChatCount > 0 ? unreadChatCount : undefined,
          }}
        />
      </SidebarContent>

      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
