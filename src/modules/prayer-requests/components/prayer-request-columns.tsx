"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { es, enUS } from "date-fns/locale";
import { Heart, MessageCircle } from "lucide-react";
import UserAvatar from "@/components/user-avatar";
import { Badge } from "@/components/ui/badge";
import { PrayerRequestResource } from "../types";
import { PrayerRequestCategoryBadge } from "./prayer-request-category-badge";
import { PrayerRequestStatusBadge } from "./prayer-request-status-badge";
import { PrayerRequestTitleCell } from "./prayer-request-title-cell";
import { PrayerRequestVisibilityBadge } from "./prayer-request-visibility-badge";

type TFn = (key: string) => string;

export function createPrayerRequestColumns(
  t: TFn,
  locale: string
): ColumnDef<PrayerRequestResource>[] {
  const dateFnsLocale = locale === "es" ? es : enUS;

  return [
    {
      accessorKey: "attributes.title",
      header: t("prayer_requests.columns.request"),
      cell: ({ row }) => <PrayerRequestTitleCell request={row.original} />,
    },
    {
      accessorKey: "attributes.category",
      header: t("prayer_requests.columns.category"),
      cell: ({ row }) => <PrayerRequestCategoryBadge category={row.original.attributes.category} />,
    },
    {
      id: "member",
      header: t("prayer_requests.columns.author"),
      cell: ({ row }) => {
        const { member, visibility } = row.original.attributes;
        if (!member) return <span className="text-muted-foreground text-xs">—</span>;
        const fullName = member.full_name || `${member.first_name} ${member.last_name}`;
        return (
          <div className="flex items-center gap-2">
            <UserAvatar name={fullName} avatar={member.avatar_url ?? undefined} />
            <div className="flex flex-col">
              <span className="text-sm font-medium leading-none">{fullName}</span>
              {visibility === "anonymous" && (
                <Badge variant="secondary" className="mt-1 w-fit text-[10px] px-1.5 py-0">
                  {t("prayer_requests.columns.anonymous_on_wall")}
                </Badge>
              )}
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "attributes.visibility",
      header: t("prayer_requests.columns.visibility"),
      cell: ({ row }) => <PrayerRequestVisibilityBadge visibility={row.original.attributes.visibility} />,
    },
    {
      accessorKey: "attributes.status",
      header: t("prayer_requests.columns.status"),
      cell: ({ row }) => <PrayerRequestStatusBadge status={row.original.attributes.status} />,
    },
    {
      accessorKey: "attributes.prayers_count",
      header: t("prayer_requests.columns.prayers_count"),
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-sm">
          <Heart className="h-3.5 w-3.5 text-rose-500" />
          <span>{row.original.attributes.prayers_count}</span>
        </div>
      ),
    },
    {
      accessorKey: "attributes.encouragements_count",
      header: t("prayer_requests.columns.encouragements_count"),
      cell: ({ row }) => (
        <div className="flex items-center gap-1 text-sm">
          <MessageCircle className="h-3.5 w-3.5 text-muted-foreground" />
          <span>{row.original.attributes.encouragements_count ?? 0}</span>
        </div>
      ),
    },
    {
      accessorKey: "attributes.created_at",
      header: t("prayer_requests.columns.created_at"),
      cell: ({ row }) => {
        const val = row.original.attributes.created_at;
        try {
          return <span className="text-xs text-muted-foreground">{format(new Date(val), "dd MMM yyyy", { locale: dateFnsLocale })}</span>;
        } catch {
          return <span className="text-xs text-muted-foreground">{val}</span>;
        }
      },
    },
  ];
}
