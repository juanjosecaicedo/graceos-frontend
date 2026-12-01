"use client";

import { useState } from "react";
import {
  ChevronsUpDown,
  MessageSquare,
  Settings,
  UserCircle,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import UserAvatar from "@/components/user-avatar";
import { LogoutButton } from "@/components/auth/logout-button";
import { useTranslation } from "@/context/i18n-context";
import { FeedbackDialog } from "@/modules/feedback/components/FeedbackDialog";

interface NavUserProps {
  user: {
    name: string;
    email: string;
    avatar?: string | null;
    color?: string;
    role?: { name: string };
    is_active?: boolean;
  };
}

export function NavUser({ user }: NavUserProps) {
  const { isMobile } = useSidebar();
  const { locale, t } = useTranslation();
  const [feedbackOpen, setFeedbackOpen] = useState(false);

  const l = (url: string) => `/${locale}${url}`;

  return (
    <SidebarMenu>
      <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton
              size="lg"
              tooltip={user.name}
              className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0!"
            >
              <UserAvatar
                name={user.name}
                avatar={user.avatar ?? undefined}
                color={user.color}
                className="h-8 w-8 rounded-lg shrink-0"
                initialsClassName="rounded-lg"
              />
              <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                <span className="truncate font-semibold">{user.name}</span>
                <div className="flex items-center space-x-1">
                  <span className="truncate text-xs text-muted-foreground">
                    {user.role?.name}
                  </span>
                  {!user.is_active && (
                    <Badge variant="secondary" className="text-xs">
                      {t("sidebar.status_inactivo")}
                    </Badge>
                  )}
                </div>
              </div>
              <ChevronsUpDown className="ml-auto size-4 group-data-[collapsible=icon]:hidden" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg shadow-md"
            side={isMobile ? "bottom" : "right"}
            align="end"
            sideOffset={8}
          >
            <DropdownMenuLabel className="p-0 font-normal">
              <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
                <UserAvatar
                  name={user.name}
                  avatar={user.avatar ?? undefined}
                  color={user.color}
                  className="h-8 w-8 rounded-lg"
                  initialsClassName="rounded-lg"
                />
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">{user.name}</span>
                  <span className="truncate text-xs text-muted-foreground">{user.email}</span>
                </div>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link href={l("/profile")} className="cursor-pointer">
                <UserCircle className="mr-2 h-4 w-4" />
                {t("sidebar.my_profile")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => setFeedbackOpen(true)} className="cursor-pointer">
              <MessageSquare className="mr-2 h-4 w-4" />
              {t("feedback.trigger")}
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={l("/settings")} className="cursor-pointer">
                <Settings className="mr-2 h-4 w-4" />
                {t("common.settings")}
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <LogoutButton />
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
    </SidebarMenu>
  );
}
