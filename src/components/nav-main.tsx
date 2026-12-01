"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { Badge } from "@/components/ui/badge";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar";
import type { NavItem, NavSection } from "@/components/navigation-items";
import { cn } from "cn";

interface NavMainProps {
  sections: NavSection[];
  badgeValues?: Record<string, number | undefined>;
}

export function NavMain({ sections, badgeValues = {} }: NavMainProps) {
  const { user, hasAnyPermission } = useAuth();
  const { locale, t } = useTranslation();
  const pathname = usePathname();
  const { state, isMobile } = useSidebar();
  const isCollapsed = state === "collapsed" && !isMobile;

  const canSeeNavItem = (item: { permissions?: string[]; allowSystem?: boolean }) => {
    if (!item.permissions?.length) return true;
    if (item.allowSystem && user?.is_system) return true;
    return hasAnyPermission(item.permissions);
  };

  // Helper to prefix URLs with locale
  const l = (url: string) => `/${locale}${url}`;
  const basePath = (url: string) => l(url).split("?")[0];

  // Longest matching base path wins so nested routes (e.g. /members/create)
  // highlight their parent item, and items sharing a prefix never both show as active.
  const allUrls = sections.flatMap((section) =>
    section.items.flatMap((item) =>
      item.items?.map((sub) => sub.url) ?? (item.url ? [item.url] : []),
    ),
  );

  const activeBasePath = allUrls
    .map((url) => basePath(url))
    .filter((base) => pathname === base || pathname.startsWith(`${base}/`))
    .sort((a, b) => b.length - a.length)[0];

  const renderItem = (item: NavItem) => {
    // 1. Items with collapsible subitems
    if (item.items && item.items.length > 0) {
      const visibleSubItems = item.items.filter((sub) => canSeeNavItem(sub));

      if (visibleSubItems.length === 0) return null;

      const isParentActive = visibleSubItems.some(
        (sub) => basePath(sub.url) === activeBasePath,
      );

      // Aggregate badge counts from sub-items or parent badge
      const parentBadgeCount = item.badge?.key
        ? badgeValues[item.badge.key]
        : visibleSubItems.reduce((acc, sub) => {
            const count = sub.badge?.key ? badgeValues[sub.badge.key] : undefined;
            return count ? (acc ?? 0) + count : acc;
          }, undefined as number | undefined);

      const parentTooltipText = parentBadgeCount
        ? `${t(item.title)} (${parentBadgeCount})`
        : t(item.title);

      // When collapsed to icons, render a flyout DropdownMenu
      if (isCollapsed) {
        return (
          <SidebarMenuItem
            key={item.title}
            className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center"
          >
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  tooltip={parentTooltipText}
                  isActive={isParentActive}
                  className={cn(
                    "hover:bg-primary/10 hover:text-primary transition-colors group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-2!",
                    isParentActive &&
                      "bg-primary/10 text-primary font-medium ring-1 ring-primary/30 shadow-xs",
                  )}
                >
                  <item.icon className="size-4 shrink-0" />
                  <span className="group-data-[collapsible=icon]:hidden">
                    {t(item.title)}
                  </span>
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                side="right"
                align="start"
                sideOffset={8}
                className="min-w-48 rounded-lg shadow-md"
              >
                <DropdownMenuLabel className="text-xs font-semibold text-muted-foreground px-2 py-1.5">
                  {t(item.title)}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {visibleSubItems.map((subItem) => {
                  const isSubActive = basePath(subItem.url) === activeBasePath;
                  const subBadge = subItem.badge?.key
                    ? badgeValues[subItem.badge.key]
                    : undefined;

                  return (
                    <DropdownMenuItem
                      key={subItem.title}
                      asChild
                      className={cn(
                        "cursor-pointer",
                        isSubActive &&
                          "border-l-2 border-primary bg-primary/10 text-primary font-medium rounded-l-none",
                      )}
                    >
                      <Link
                        href={l(subItem.url)}
                        className="flex items-center justify-between w-full"
                      >
                        <span className="truncate">{t(subItem.title)}</span>
                        {subBadge && (
                          <Badge
                            variant={subItem.badge?.variant ?? "default"}
                            className={cn(
                              "ml-auto text-xs px-1.5 py-0 h-5",
                              subItem.badge?.className,
                            )}
                          >
                            {subBadge}
                          </Badge>
                        )}
                      </Link>
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        );
      }

      // When expanded, render the collapsible accordion
      return (
        <Collapsible
          key={item.title}
          asChild
          defaultOpen={isParentActive}
          className="group/collapsible"
        >
          <SidebarMenuItem className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center">
            <CollapsibleTrigger asChild>
              <SidebarMenuButton
                tooltip={parentTooltipText}
                isActive={isParentActive}
                className={cn(
                  "hover:bg-primary/10 hover:text-primary transition-colors group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-2!",
                  isParentActive && [
                    "font-semibold text-foreground bg-sidebar-accent/50",
                    "group-data-[collapsible=icon]:border-l-0 group-data-[collapsible=icon]:bg-primary/10 group-data-[collapsible=icon]:text-primary group-data-[collapsible=icon]:ring-1 group-data-[collapsible=icon]:ring-primary/30",
                  ],
                )}
              >
                <item.icon className="size-4 shrink-0" />
                <span className="group-data-[collapsible=icon]:hidden">
                  {t(item.title)}
                </span>
                {parentBadgeCount && (
                  <Badge
                    variant={item.badge?.variant ?? "default"}
                    className={cn(
                      "ml-auto mr-1 text-xs px-1.5 py-0 h-5 group-data-[collapsible=icon]:hidden",
                      item.badge?.className,
                    )}
                  >
                    {parentBadgeCount}
                  </Badge>
                )}
                <ChevronRight className="ml-auto size-4 transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 group-data-[collapsible=icon]:hidden" />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                {visibleSubItems.map((subItem) => {
                  const isSubActive = basePath(subItem.url) === activeBasePath;
                  const subBadge = subItem.badge?.key
                    ? badgeValues[subItem.badge.key]
                    : undefined;

                  return (
                    <SidebarMenuSubItem key={subItem.title}>
                      <SidebarMenuSubButton
                        asChild
                        isActive={isSubActive}
                        className={cn(
                          "transition-colors",
                          isSubActive
                            ? "border-l-2 border-primary bg-primary/10 text-primary font-medium hover:bg-primary/15 hover:text-primary rounded-l-none"
                            : "text-muted-foreground hover:text-foreground hover:bg-sidebar-accent/50",
                        )}
                      >
                        <Link
                          href={l(subItem.url)}
                          className="flex items-center justify-between w-full"
                        >
                          <span>{t(subItem.title)}</span>
                          {subBadge && (
                            <Badge
                              variant={subItem.badge?.variant ?? "default"}
                              className={cn(
                                "ml-auto text-xs px-1.5 py-0 h-5",
                                subItem.badge?.className,
                              )}
                            >
                              {subBadge}
                            </Badge>
                          )}
                        </Link>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  );
                })}
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>
      );
    }

    // 2. Direct single items (Dashboard, Notifications, etc.)
    if (!canSeeNavItem(item)) {
      return null;
    }

    const isActive = basePath(item.url || "") === activeBasePath;
    const badgeCount = item.badge?.key
      ? badgeValues[item.badge.key]
      : undefined;
    const tooltipText = badgeCount
      ? `${t(item.title)} (${badgeCount})`
      : t(item.title);

    return (
      <SidebarMenuItem
        key={item.title}
        className="group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center"
      >
        <SidebarMenuButton
          asChild
          isActive={isActive}
          tooltip={tooltipText}
          className={cn(
            "hover:bg-primary/10 hover:text-primary transition-colors group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-2!",
            isActive && [
              "border-l-2 border-primary bg-primary/10 text-primary font-medium hover:bg-primary/15 rounded-l-none",
              "group-data-[collapsible=icon]:border-l-0 group-data-[collapsible=icon]:bg-primary/10 group-data-[collapsible=icon]:text-primary group-data-[collapsible=icon]:ring-1 group-data-[collapsible=icon]:ring-primary/30",
            ],
          )}
        >
          <Link href={l(item.url || "#")} className="relative">
            <item.icon className="size-4 shrink-0" />
            <span className="group-data-[collapsible=icon]:hidden">
              {t(item.title)}
            </span>
            {badgeCount && (
              <Badge
                variant={item.badge?.variant ?? "default"}
                className={cn(
                  "ml-auto text-xs px-1.5 py-0 h-5 group-data-[collapsible=icon]:hidden",
                  item.badge?.className,
                )}
              >
                {badgeCount}
              </Badge>
            )}
            {badgeCount ? (
              <span className="hidden group-data-[collapsible=icon]:block absolute top-0.5 right-0.5 size-2 rounded-full bg-primary" />
            ) : null}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  return (
    <>
      {sections.map((section, idx) => {
        const renderedItems = section.items.map((item) => renderItem(item)).filter(Boolean);
        if (renderedItems.length === 0) return null;

        return (
          <SidebarGroup key={section.title || idx}>
            {section.title && (
              <SidebarGroupLabel>{t(section.title)}</SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu>{renderedItems}</SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        );
      })}
    </>
  );
}
