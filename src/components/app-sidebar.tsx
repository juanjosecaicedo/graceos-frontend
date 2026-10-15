"use client";

import packageJson from "../../package.json";
import type * as React from "react";
import {
  Calendar,
  CalendarDays,
  CreditCard,
  Heart,
  Home,
  Newspaper,
  Settings,
  Shield,
  Users,
  Bell,
  UserCheck,
  HeartHandshake,
  User,
  UserCircle,
  ChevronUp,
  Package,
  Building,
  UserCog,
  QrCode,
  CalendarCog,
  Notebook,
  LogsIcon,
  Building2,
  FolderOpenIcon,
  TrendingUp,
  TrendingDown,
  ChartNetwork,
  FileTextIcon,
  Download,
  Upload,
  HandCoins,
  BookUser,
  DatabaseBackup,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { LogoutButton } from "@/components/auth/logout-button";
import { useSettings } from "@/context/settings-context";
import { usePathname } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { useAppointmentCountByStatus } from "@/modules/appointments/hooks/useAppointmentsQueries";
import Image from "next/image";
import logo from "@/app/favicon-32x32.png";
import UserAvatar from "@/components/user-avatar";
import { cn } from "cn";

type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

interface NavItem {
  title: string;
  url: string;
  icon: React.ElementType;
  permissions?: string[];
  badge?: { key: string; variant?: BadgeVariant; className?: string };
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navigationItems: NavSection[] = [
  {
    title: "sidebar.sections.main",
    items: [
      {
        title: "sidebar.items.dashboard",
        url: "/dashboard",
        icon: Home,
        permissions: ["view_dashboard"],
      },
      {
        title: "sidebar.items.notifications",
        url: "/notifications",
        icon: Bell,
        permissions: ["view_notifications"],
      },
    ],
  },
  {
    title: "sidebar.sections.management",
    items: [
      {
        title: "sidebar.items.users",
        url: "/users",
        icon: User,
        permissions: ["view_users"],
      },
      {
        title: "sidebar.items.members",
        url: "/members",
        icon: Users,
        permissions: ["view_members"],
      },
      {
        title: "sidebar.items.teams",
        url: "/teams",
        icon: Users,
        permissions: ["view_teams"],
      },
      {
        title: "sidebar.items.events",
        url: "/events",
        icon: Calendar,
        permissions: ["view_events"],
      },
      {
        title: "sidebar.items.calendar",
        url: "/calendar",
        icon: CalendarDays,
        permissions: ["view_events"],
      },
      {
        title: "sidebar.items.eventCollections",
        url: "/event-collections",
        icon: CreditCard,
        permissions: ["view_event_collections"],
      },
      {
        title: "sidebar.items.attendance",
        url: "/attendance",
        icon: UserCheck,
        permissions: ["view_attendance"],
      },
      {
        title: "sidebar.items.inventory",
        url: "/inventory",
        icon: Package,
        permissions: ["view_inventory"],
      },
      {
        title: "sidebar.items.schools_training",
        url: "/schools-training",
        icon: Notebook,
        permissions: ["view_inventory"],
      },
    ],
  },
  {
    title: "sidebar.sections.church_network",
    items: [
      {
        title: "sidebar.items.churches",
        url: "/churches",
        icon: Building,
        permissions: ["view_churches"],
      },
      {
        title: "sidebar.items.districts",
        url: "/districts",
        icon: Building,
        permissions: ["view_districts"],
      },
      {
        title: "sidebar.items.responsibles",
        url: "/church-responsibles",
        icon: UserCog,
        permissions: ["view_church_responsibles"],
      },
      {
        title: "sidebar.items.services",
        url: "/services",
        icon: CalendarCog,
        permissions: ["view_inventory"],
      },
      {
        title: "sidebar.items.news",
        url: "/news",
        icon: Newspaper,
        permissions: ["view_news"],
      },
    ],
  },
  {
    title: "sidebar.sections.finances",
    items: [
      {
        title: "sidebar.items.commercial_users",
        url: "/finances/commercial-users",
        icon: Building2,
        permissions: ["view_finances"],
      },
      {
        title: "sidebar.items.incomes",
        url: "/finances/incomes",
        icon: TrendingUp,
        permissions: ["view_finances"],
      },
      {
        title: "sidebar.items.expenses",
        url: "/finances/expenses",
        icon: TrendingDown,
        permissions: ["view_finances"],
      },
      {
        title: "sidebar.items.donations",
        url: "/finances?tab=donations",
        icon: HandCoins,
        permissions: ["view_donations"],
      },
      {
        title: "sidebar.items.stats",
        url: "/finances/stats",
        icon: ChartNetwork,
        permissions: ["view_finances"],
      },
      {
        title: "sidebar.items.invoices",
        url: "/finances/invoices",
        icon: FileTextIcon,
        permissions: ["view_invoices"],
      },
    ],
  },
  {
    title: "sidebar.sections.pastoral",
    items: [
      {
        title: "sidebar.items.pastors",
        url: "/pastors",
        icon: BookUser,
        permissions: ["view_pastors"],
      },
      {
        title: "sidebar.items.appointments",
        url: "/appointments",
        icon: CalendarCog,
        permissions: ["view_appointments"],
        badge: {
          key: "appointments_pending",
          className: "bg-warning text-warning-foreground",
        },
      },
      {
        title: "sidebar.items.spiritual_tracking",
        url: "/spiritual-tracking",
        icon: Heart,
        permissions: ["view_spiritual_tracking"],
      },
      {
        title: "sidebar.items.volunteering",
        url: "/volunteering",
        icon: HeartHandshake,
        permissions: ["view_volunteer_opportunities"],
      },
    ],
  },
  {
    title: "sidebar.sections.tools",
    items: [
      {
        title: "sidebar.items.qr_generator",
        url: "/qr-generator",
        icon: QrCode,
        permissions: ["view_qr_codes"],
      },
      {
        title: "sidebar.items.communication_templates",
        url: "/communication-templates",
        icon: Newspaper,
        permissions: ["view_communication_templates"],
      },
      {
        title: "sidebar.items.storage_manager",
        url: "/storage-manager",
        icon: FolderOpenIcon,
        permissions: ["view_folders"],
      },
      {
        title: "sidebar.items.exports",
        url: "/exports",
        icon: Download,
        permissions: ["view_exports"],
      },
      {
        title: "sidebar.items.imports",
        url: "/imports",
        icon: Upload,
        permissions: ["create_imports"],
      },
    ],
  },
  {
    title: "sidebar.sections.administration",
    items: [
      {
        title: "sidebar.items.roles",
        url: "/roles",
        icon: Shield,
        permissions: ["view_roles"],
      },
      {
        title: "sidebar.items.audit_logs",
        url: "/audit-logs",
        icon: LogsIcon,
        permissions: ["view_audit_logs"],
      },
      {
        title: "sidebar.items.backups",
        url: "/backups",
        icon: DatabaseBackup,
        permissions: ["view_backups"],
      },
      {
        title: "sidebar.items.settings",
        url: "/settings",
        icon: Settings,
        permissions: ["view_settings"],
      },
    ],
  },
];

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const { user, hasAnyPermission } = useAuth();
  const { get } = useSettings();
  const { locale, t } = useTranslation();
  const pathname = usePathname();
  const { data: appointmentCountByStatus } = useAppointmentCountByStatus();

  const badgeValues: Record<string, number | undefined> = {
    appointments_pending: appointmentCountByStatus?.data?.pending,
  };

  if (!user) return null;

  const name = get<string>("app_name");
  const logoApp = get<string>("app_logo");

  // Helper to prefix URLs with locale
  const l = (url: string) => `/${locale}${url}`;
  const basePath = (url: string) => l(url).split("?")[0];

  // Longest matching base path wins so nested routes (e.g. /members/create)
  // highlight their parent item, and items sharing a prefix (e.g. /finances
  // vs /finances/incomes) never both show as active at once.
  const activeBasePath = navigationItems
    .flatMap((section) => section.items)
    .map((item) => basePath(item.url))
    .filter((base) => pathname === base || pathname.startsWith(`${base}/`))
    .sort((a, b) => b.length - a.length)[0];

  return (
    <Sidebar variant="inset" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" asChild>
              <Link href={l("/dashboard")}>
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg">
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
                      className="w-10"
                      width={40}
                      height={40}
                    />
                  )}
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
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

      <SidebarContent>
        {navigationItems.map((section) => {
          const visibleItems = section.items.filter(
            (item) =>
              !item.permissions?.length || hasAnyPermission(item.permissions),
          );

          if (visibleItems.length === 0) return null;

          return (
            <SidebarGroup key={section.title}>
              <SidebarGroupLabel>{t(section.title)}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {visibleItems.map((item) => {
                    const isActive = basePath(item.url) === activeBasePath;
                    return (
                      <SidebarMenuItem key={item.title}>
                        <PermissionGuard permissions={item.permissions ?? []}>
                          <SidebarMenuButton
                            asChild
                            className={cn(
                              "hover:bg-primary/10 hover:text-primary",
                              {
                                "border-l-2 border-primary bg-primary/10 text-primary hover:bg-primary/20":
                                  isActive,
                              },
                            )}
                          >
                            <Link href={l(item.url)}>
                              <item.icon />
                              <span>{t(item.title)}</span>
                              {item.badge && !!badgeValues[item.badge.key] && (
                                <Badge
                                  variant={item.badge.variant ?? "default"}
                                  className={cn(
                                    "ml-auto text-xs px-1.5 py-0 h-5",
                                    item.badge.className,
                                  )}
                                >
                                  {badgeValues[item.badge.key]}
                                </Badge>
                              )}
                            </Link>
                          </SidebarMenuButton>
                        </PermissionGuard>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  size="lg"
                  className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                >
                  <UserAvatar
                    name={user.name}
                    avatar={user.avatar ?? undefined}
                    color={user.color}
                    className="h-8 w-8 rounded-lg"
                    initialsClassName="rounded-lg"
                  />
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">{user.name}</span>
                    <div className="flex items-center space-x-1">
                      <span className="truncate text-xs">
                        {user.role?.name}
                      </span>
                      {!user.is_active && (
                        <Badge variant="secondary" className="text-xs">
                          {t("sidebar.status_inactivo")}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <ChevronUp className="ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>

              <DropdownMenuContent
                side="bottom"
                align="end"
                sideOffset={4}
                className="min-w-56"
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
                      <span className="truncate font-semibold">
                        {user.name}
                      </span>
                      <span className="truncate text-xs">{user.email}</span>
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
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
