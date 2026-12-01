"use client";

import Link from "next/link";
import { CalendarDays, LayoutTemplate, Music, Settings } from "lucide-react";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { cn } from "cn";

export type WorshipNavSection = "plans" | "songs" | "templates" | "settings";

interface WorshipNavTabsProps {
  active: WorshipNavSection;
}

export function WorshipNavTabs({ active }: WorshipNavTabsProps) {
  const { locale, t } = useTranslation();
  const { hasPermission } = usePermissions();
  const canManage = hasPermission(PERMISSIONS.WORSHIP.MANAGE);
  const base = `/${locale}/worship`;

  const items = [
    { key: "plans" as const, href: base, icon: CalendarDays, label: t("worship.nav.plans") },
    { key: "songs" as const, href: `${base}/songs`, icon: Music, label: t("worship.nav.songs") },
    ...(canManage
      ? [
          {
            key: "templates" as const,
            href: `${base}/templates`,
            icon: LayoutTemplate,
            label: t("worship.nav.templates"),
          },
        ]
      : []),
    {
      key: "settings" as const,
      href: `${base}/settings`,
      icon: Settings,
      label: t("worship.nav.settings"),
    },
  ];

  return (
    <nav className="flex flex-wrap gap-1 border-b pb-2" aria-label={t("worship.title")}>
      {items.map(({ key, href, icon: Icon, label }) => {
        const isCurrent = key === active;
        return (
          <Link
            key={key}
            href={href}
            className={cn(
              "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              isCurrent
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
