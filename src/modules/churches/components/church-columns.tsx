import type { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { ColorDot } from "@/components/ui/color-dot";
import { MapPin, TrophyIcon, UsersIcon } from "lucide-react";
import { ChurchResource } from "@/modules/churches/types";
import type { TFunction } from "@/context/i18n-context";
import { getCountryByCode } from "@/constants/countries";
import Image from "next/image";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { ReactNode } from "react";

const TYPE_KEYS: Record<string, string> = {
  church: "churches.types.church",
  child_church: "churches.types.child_church",
  cell: "churches.types.cell",
  preaching_point: "churches.types.preaching_point",
  mission_field: "churches.types.mission_field",
};

const STATUS_KEYS: Record<string, string> = {
  active: "churches.statuses.active",
  development: "churches.statuses.development",
  inactive: "churches.statuses.inactive",
  closed: "churches.statuses.closed",
};

const STATUS_VARIANTS: Record<
  string,
  "default" | "secondary" | "destructive" | "outline"
> = {
  active: "default",
  development: "secondary",
  inactive: "destructive",
  closed: "outline",
};

export const getChurchColumns = (t: TFunction): ColumnDef<ChurchResource>[] => [
  {
    accessorFn: (row) => row.attributes.name,
    id: "name",
    header: t("churches.table.columns.name"),
    cell: ({ row }) => {
      const { name, foundation_date, color, meta_data } =
        row.original.attributes;

      const churchContend = (): ReactNode => (
        <div className="flex items-center gap-2">
          <ColorDot color={color} />
          <div>
            <div className="font-semibold flex items-center gap-1.5">
              <div>{name}</div>
              {meta_data?.has_most_members && (
                <TrophyIcon className="h-4 w-4 text-yellow-500" />
              )}
            </div>
            {foundation_date && (
              <div className="text-xs text-muted-foreground">
                {t("churches.table.founded")}:{" "}
                {new Date(foundation_date).toLocaleDateString()}
              </div>
            )}
          </div>
        </div>
      );

      if (meta_data.has_most_members) {
        return (
          <Tooltip>
            <TooltipTrigger>{churchContend()}</TooltipTrigger>
            <TooltipContent>
              <p>{t("churches.table.columns.has_most_members")}</p>
            </TooltipContent>
          </Tooltip>
        );
      }

      return churchContend();
    },
  },
  {
    accessorFn: (row) => row.attributes.district?.data?.name,
    id: "district",
    header: t("churches.table.columns.district"),
    cell: ({ row }) => (
      <Badge variant="outline">
        {row.original.attributes.district?.data?.name ?? "-"}
      </Badge>
    ),
  },
  {
    accessorFn: (row) => row.attributes.type,
    id: "type",
    header: t("churches.table.columns.type"),
    cell: ({ row }) => (
      <Badge variant="outline">
        {t(
          TYPE_KEYS[row.original.attributes.type] ??
            row.original.attributes.type,
        )}
      </Badge>
    ),
  },
  {
    accessorFn: (row) => row.attributes.parent?.data?.name,
    id: "parent",
    header: t("churches.table.columns.parent"),
    cell: ({ row }) => (
      <Badge variant="secondary">
        {row.original.attributes.parent?.data?.name ?? "-"}
      </Badge>
    ),
  },
  {
    //add country column
    accessorFn: (row) => row.attributes.country,
    id: "country",
    header: t("churches.table.columns.country"),
    cell: ({ row }) => {
      const country = row.original.attributes.country;
      if (country) {
        return (
          <div className="flex items-center gap-1.5">
            <Image
              src={`https://flagcdn.com/w20/${country.toLowerCase()}.png`}
              alt=""
              aria-hidden="true"
              width={20}
              height={20}
            />
            <span>{getCountryByCode(country)?.label ?? country}</span>
          </div>
        );
      }
      return <></>;
    },
  },
  {
    accessorFn: (row) => row.attributes.meta_data?.total_members,
    id: "total_members",
    header: t("churches.table.columns.total_members"),
    cell: ({ row }) => (
      <Badge variant="secondary" className="flex items-center gap-1.5">
        <span>{row.original.attributes.meta_data?.total_members ?? "-"}</span>
        <UsersIcon className="h-4 w-4" />
      </Badge>
    ),
  },
  {
    accessorFn: (row) => row.attributes.city,
    id: "location",
    header: t("churches.table.columns.location"),
    cell: ({ row }) => {
      const { city, address, state } = row.original.attributes;
      return (
        <div className="flex items-center gap-1">
          <MapPin className="h-3 w-3 text-muted-foreground shrink-0" />
          <div>
            <div className="text-sm">{city}</div>
            {address && (
              <div className="text-xs text-muted-foreground">{address}</div>
            )}
            {state && (
              <div className="text-xs text-muted-foreground">{state}</div>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorFn: (row) => row.attributes.status,
    id: "status",
    header: t("churches.table.columns.status"),
    cell: ({ row }) => {
      const status = row.original.attributes.status;
      return (
        <Badge variant={STATUS_VARIANTS[status] ?? "outline"}>
          {t(STATUS_KEYS[status] ?? status)}
        </Badge>
      );
    },
  },
];
