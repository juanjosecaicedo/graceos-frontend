import type * as React from "react";
import {
  Heart,
  Home,
  Shield,
  Users,
  Bell,
  Building,
  FolderOpenIcon,
  TrendingUp,
  Calendar,
  CalendarDays,
  CreditCard,
  UserCheck,
  Package,
  Notebook,
  User,
  UserCog,
  CalendarCog,
  Newspaper,
  Building2,
  TrendingDown,
  HandCoins,
  ChartNetwork,
  FileTextIcon,
  BookUser,
  HeartHandshake,
  QrCode,
  Download,
  Upload,
  LogsIcon,
  DatabaseBackup,
  Settings,
  MessageSquare,
  Briefcase,
  CalendarOff,
  CalendarRange,
  CheckSquare,
  BookOpen,
  Globe,
  BarChart3,
  BookMarked,
  Music,
  Trophy,
} from "lucide-react";

export type BadgeVariant = "default" | "secondary" | "destructive" | "outline";

export interface NavSubItem {
  title: string;
  url: string;
  icon?: React.ElementType;
  permissions?: string[];
  allowSystem?: boolean;
  badge?: { key: string; variant?: BadgeVariant; className?: string };
}

export interface NavItem {
  title: string;
  url?: string;
  icon: React.ElementType;
  permissions?: string[];
  allowSystem?: boolean;
  badge?: { key: string; variant?: BadgeVariant; className?: string };
  items?: NavSubItem[];
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

export const navigationItems: NavSection[] = [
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
        title: "sidebar.items.chat",
        url: "/chat",
        icon: MessageSquare,
        badge: { key: "chat_unread", variant: "default" },
      },
      {
        title: "sidebar.items.notifications",
        url: "/notifications",
        icon: Bell,
        permissions: ["view_notifications"],
      },
      {
        title: "sidebar.items.documentation",
        url: "/docs",
        icon: BookOpen,
      },
    ],
  },
  {
    title: "sidebar.system_management",
    items: [
      {
        title: "sidebar.sections.management",
        icon: Users,
        items: [
          {
            title: "sidebar.items.members",
            url: "/members",
            icon: Users,
            permissions: ["view_members"],
          },
          {
            title: "sidebar.items.employees",
            url: "/employees",
            icon: Briefcase,
            permissions: ["view_employees"],
          },
          {
            title: "sidebar.items.absences",
            url: "/absences",
            icon: CalendarOff,
            permissions: ["view_absences"],
          },
          {
            title: "sidebar.items.teams",
            url: "/teams",
            icon: Users,
            permissions: ["view_teams"],
          },
          {
            title: "sidebar.items.tasks",
            url: "/tasks",
            icon: CheckSquare,
            permissions: ["view_tasks"],
          },
          {
            title: "sidebar.items.events",
            url: "/events",
            icon: Calendar,
            permissions: ["view_events"],
          },
          {
            title: "sidebar.items.planning",
            url: "/planning",
            icon: CalendarRange,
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
        icon: Building,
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
        icon: TrendingUp,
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
            title: "sidebar.items.donation_certificates",
            url: "/finances/donation-certificates",
            icon: FileTextIcon,
            permissions: ["view_incomes", "view_donations"],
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
        icon: Heart,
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
          },
          {
            title: "sidebar.items.spiritual_tracking",
            url: "/spiritual-tracking",
            icon: Heart,
            permissions: ["view_spiritual_tracking"],
          },
          {
            title: "sidebar.items.prayer_requests",
            url: "/prayer-requests",
            icon: HeartHandshake,
            permissions: ["view_prayer_requests"],
          },
          {
            title: "sidebar.items.small_groups",
            url: "/small-groups",
            icon: Users,
            permissions: ["view_small_groups"],
          },
          {
            title: "sidebar.items.reading_plans",
            url: "/reading-plans",
            icon: BookOpen,
            permissions: ["view_reading_plans"],
          },
          {
            title: "sidebar.items.daily_challenges",
            url: "/daily-challenges",
            icon: Trophy,
            permissions: ["view_daily_challenges"],
          },
          {
            title: "sidebar.items.sermons",
            url: "/sermons",
            icon: BookMarked,
            permissions: ["view_sermons"],
          },
          {
            title: "sidebar.items.pastoral_visits",
            url: "/pastoral-visits",
            icon: UserCheck,
            permissions: ["view_pastoral_visits"],
          },
          {
            title: "sidebar.items.testimonies",
            url: "/testimonies",
            icon: MessageSquare,
            permissions: ["view_testimonies"],
          },
          {
            title: "sidebar.items.volunteering",
            url: "/volunteering",
            icon: HeartHandshake,
            permissions: ["view_volunteer_opportunities"],
          },
          {
            title: "sidebar.items.worship",
            url: "/worship",
            icon: Music,
            permissions: ["view_worship", "manage_worship"],
          },
        ],
      },
      {
        title: "sidebar.sections.tools",
        icon: FolderOpenIcon,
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
        icon: Shield,
        items: [
          {
            title: "sidebar.items.users",
            url: "/users",
            icon: User,
            permissions: ["view_users"],
          },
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
    ],
  },
  {
    title: "sidebar.sections.platform",
    items: [
      {
        title: "sidebar.items.daily_verses_group",
        icon: Globe,
        allowSystem: true,
        items: [
          {
            title: "sidebar.items.daily_verses",
            url: "/platform/daily-verses",
            icon: BookOpen,
            permissions: ["daily_verses.view", "daily_verses.assign"],
            allowSystem: true,
          },
          {
            title: "sidebar.items.daily_verses_stats",
            url: "/platform/daily-verses/stats",
            icon: BarChart3,
            permissions: ["daily_verses.stats"],
            allowSystem: true,
          },
          {
            title: "sidebar.items.daily_verses_fallback",
            url: "/platform/daily-verses/fallback-verses",
            icon: BookMarked,
            permissions: ["daily_verses.view", "daily_verses.settings"],
            allowSystem: true,
          },
          {
            title: "sidebar.items.daily_verses_settings",
            url: "/platform/daily-verses/settings",
            icon: Settings,
            permissions: ["daily_verses.settings"],
            allowSystem: true,
          },
        ],
      },
    ],
  },
];
