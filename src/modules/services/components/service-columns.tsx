import type { ColumnDef } from "@tanstack/react-table";
import { CalendarOff } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ServiceResource } from "@/modules/services/types";
import CellChurch from "@/components/cell-chruch";
import { ServiceAudienceBadge } from "./service-audience-badge";

const DAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;

const getDayLabel = (
  value: number | undefined,
  t: (key: string, params?: Record<string, string | number>) => string,
) => {
  if (value === undefined) return "—";
  const key = DAY_KEYS[value - 1];
  return key ? t(`common.days.${key}`) : "—";
};

export const getServiceColumns = (
  t: (key: string, params?: Record<string, string | number>) => string,
): ColumnDef<ServiceResource>[] => [
  {
    accessorKey: "attributes.name",
    header: t("services.table.name"),
    cell: ({ row }) => {
      const upcoming = row.original.attributes.upcoming_exceptions ?? [];
      const badgeKey = upcoming.length === 1 ? "services.exceptions.badge_one" : "services.exceptions.badge_other";
      return (
        <div className="flex flex-wrap items-center gap-2">
          <span>{row.original.attributes.name}</span>
          {upcoming.length > 0 && (
            <Badge variant="secondary" className="gap-1 text-xs text-amber-600 dark:text-amber-400">
              <CalendarOff className="size-3" />
              {t(badgeKey, { count: upcoming.length })}
            </Badge>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "attributes.description",
    header: t("services.table.description"),
    cell: ({ row }) => <p className="text-sm text-gray-500">{row.original.attributes.description ?? "—"}</p>,
  },
  {
    accessorKey: "attributes.target_audience",
    header: t("services.table.audience"),
    cell: ({ row }) => (
      <ServiceAudienceBadge
        audience={row.original.attributes.target_audience}
        recipients={row.original.attributes.notification_recipients}
        t={t}
      />
    ),
  },
  {
    accessorKey: "attributes.church.data.name",
    header: t("services.table.church"),
    cell: ({ row }) => {
      if (row.original.attributes.church) {
        return (
          <CellChurch
            id={row.original.attributes.church_id}
            name={row.original.attributes.church.data.name}
            address={row.original.attributes.church.data.address}
            email={row.original.attributes.church.data.email}
          />
        );
      }
      return "—";
    },
  },
  {
    accessorKey: "attributes.day",
    header: t("services.table.day"),
    cell: ({ row }) => <Badge variant="outline">{getDayLabel(row.original.attributes.day, t)}</Badge>,
  },
  {
    accessorKey: "attributes.start_time",
    header: t("services.table.start_time"),
    cell: ({ row }) => <span className="text-sm text-gray-500">{row.original.attributes.start_time}</span>,
  },
  {
    accessorKey: "attributes.end_time",
    header: t("services.table.end_time"),
    cell: ({ row }) => <span className="text-sm text-gray-500">{row.original.attributes.end_time}</span>,
  },
];

export const serviceColumns = getServiceColumns((key) => key);
