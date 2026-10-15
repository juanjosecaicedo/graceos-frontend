"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Briefcase,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
} from "lucide-react";
import { MemberResource } from "@/modules/members/types/members";
import CellChurch from "@/components/cell-chruch";
import type { TFunction } from "@/context/i18n-context";
import UserAvatar from "@/components/user-avatar";
import { cn } from "cn";

const getLevelLabel = (level: string, t: TFunction) => {
  const levels: Record<string, string> = {
    new_believer: t("members.filters.new_believer"),
    growing: t("members.filters.growing"),
    mature: t("members.filters.mature"),
    leader: t("members.filters.leader"),
  };
  return levels[level] || level;
};

const getStatusLabel = (status: string, t: TFunction) => {
  const statuses: Record<string, string> = {
    activo: t("members.filters.active"),
    inactivo: t("members.filters.inactive"),
    transferido: t("members.filters.transferred"),
    active: t("members.filters.active"),
    inactive: t("members.filters.inactive"),
    transferred: t("members.filters.transferred"),
  };
  return statuses[status] || status;
};

const getEmploymentStatusLabel = (status: string, t: TFunction) => {
  const statuses: Record<string, string> = {
    active: t("members.status.active"),
    inactive: t("members.status.inactive"),
    terminated: t("members.status.terminated"),
    on_leave: t("members.status.on_leave"),
  };
  return statuses[status] || status;
};

const getDocumentTypeLabel = (type: string, t: TFunction) => {
  const types: Record<string, string> = {
    national_id: t("members.document_type.cedula"),
    passport: t("members.document_type.pasaporte"),
    foreign_id: t("members.document_type.cedula_extranjeria"),
    identity_card: t("members.document_type.tarjeta_identidad"),
    other: t("members.document_type.otro"),
    cedula: t("members.document_type.cedula"),
    pasaporte: t("members.document_type.pasaporte"),
    cedula_extranjeria: t("members.document_type.cedula_extranjeria"),
    tarjeta_identidad: t("members.document_type.tarjeta_identidad"),
    otro: t("members.document_type.otro"),
  };
  return types[type] || type;
};

export const getColumns = (t: TFunction): ColumnDef<MemberResource>[] => [
  {
    accessorKey: "attributes.full_name",
    header: t("members.columns.member"),
    cell: ({ row }) => {
      const attrs = row.original.attributes;
      return (
        <div className="flex items-center gap-3 py-1">
          <UserAvatar
            name={attrs.full_name}
            color={attrs.color}
            className="size-9 shrink-0"
          />
          <div className="flex flex-col gap-0.5 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-semibold text-sm text-foreground text-nowrap">
                {attrs.full_name}
              </span>
              {attrs.is_pastor && (
                <Badge className="bg-purple-600 text-white text-[10px] py-0 px-1.5 h-4 font-medium border-0">
                  Pastor
                </Badge>
              )}
            </div>
            {attrs.membership_date && (
              <div className="text-xs text-muted-foreground flex items-center gap-1 text-nowrap">
                <Calendar className="size-3 shrink-0 text-muted-foreground/70" />
                <span>
                  {t("members.columns.member_since", {
                    date: attrs.membership_date,
                  })}
                </span>
              </div>
            )}
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "attributes.document_type",
    header: t("members.columns.document"),
    cell: ({ row }) => {
      const attrs = row.original.attributes;
      return attrs.document_type && attrs.document_number ? (
        <div className="flex flex-col gap-0.5">
          <span className="text-xs text-muted-foreground font-medium">
            {getDocumentTypeLabel(attrs.document_type, t)}
          </span>
          <span className="text-xs font-mono font-semibold text-foreground tracking-wide">
            {attrs.document_number}
          </span>
        </div>
      ) : (
        <span className="text-xs text-muted-foreground italic">
          {t("members.columns.no_document")}
        </span>
      );
    },
  },
  {
    accessorKey: "attributes.email",
    header: t("members.columns.contact"),
    cell: ({ row }) => {
      const attrs = row.original.attributes;
      const hasContact = attrs.email || attrs.phone;

      if (!hasContact) {
        return <span className="text-xs text-muted-foreground italic">—</span>;
      }

      return (
        <div className="flex flex-col gap-1">
          {attrs.email && (
            <div className="flex items-center gap-1.5 text-xs text-foreground font-medium">
              <Mail className="size-3 shrink-0 text-muted-foreground" />
              <span className="truncate max-w-[180px]">{attrs.email}</span>
            </div>
          )}
          {attrs.phone && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Phone className="size-3 shrink-0 text-muted-foreground/70" />
              <span>{attrs.phone}</span>
            </div>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "attributes.address",
    header: t("members.columns.address"),
    cell: ({ row }) => {
      const { address } = row.original.attributes;
      if (!address) {
        return <span className="text-xs text-muted-foreground italic">—</span>;
      }
      return (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <MapPin className="size-3 shrink-0 text-muted-foreground/70" />
          <span className="truncate max-w-[200px]" title={address}>
            {address}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: "attributes.church.data.name",
    header: t("members.columns.church"),
    cell: ({ row }) => {
      const { church } = row.original.attributes;

      if (!church?.data) {
        return (
          <span className="text-xs text-muted-foreground italic">
            {t("members.columns.no_church")}
          </span>
        );
      }

      return (
        <CellChurch
          id={row.original.attributes.church_id}
          name={church.data.name}
          address={church.data.address}
          email={church.data.email}
        />
      );
    },
  },
  {
    accessorKey: "attributes.spiritual_level",
    header: t("members.columns.spiritual_level"),
    cell: ({ row }) => {
      const attrs = row.original.attributes;

      const getSpiritualBadgeClass = (level: string) => {
        switch (level) {
          case "leader":
            return "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30";
          case "mature":
            return "bg-indigo-500/15 text-indigo-700 dark:text-indigo-400 border-indigo-500/30";
          case "growing":
            return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/30";
          default:
            return "bg-purple-500/15 text-purple-700 dark:text-purple-400 border-purple-500/30";
        }
      };

      if (!attrs.spiritual_level) {
        return <span></span>;
      }

      return (
        <Badge
          variant="outline"
          className={cn(
            "text-xs font-medium border text-nowrap",
            getSpiritualBadgeClass(attrs.spiritual_level),
          )}
        >
          {getLevelLabel(attrs.spiritual_level, t)}
        </Badge>
      );
    },
  },
  {
    accessorKey: "attributes.baptized",
    header: t("members.columns.baptism"),
    cell: ({ row }) => {
      const attrs = row.original.attributes;
      return (
        <div className="flex flex-col gap-0.5 items-start">
          {attrs.baptized ? (
            <Badge
              variant="outline"
              className="text-[11px] py-0.5 px-2 bg-blue-500/10 text-blue-600 border-blue-500/20 font-medium text-nowrap"
            >
              <CheckCircle2 className="size-3 mr-1 text-blue-600 inline-block" />
              {t("members.columns.baptized")}
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="text-[11px] py-0.5 px-2 text-muted-foreground border-border font-normal text-nowrap"
            >
              {t("members.columns.not_baptized")}
            </Badge>
          )}

          {attrs.baptized && attrs.baptism_date && (
            <span className="text-[10px] text-muted-foreground text-nowrap">
              {attrs.baptism_date}
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "attributes.status",
    header: t("members.columns.status"),
    cell: ({ row }) => {
      const attrs = row.original.attributes;
      const isActivo = attrs.status === "active" || attrs.status === "activo";
      const isInactivo =
        attrs.status === "inactive" || attrs.status === "inactivo";

      return (
        <span
          className={cn(
            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border text-nowrap",
            isActivo
              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 border-emerald-500/25"
              : isInactivo
                ? "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/25"
                : "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/25",
          )}
        >
          <span
            className={cn(
              "size-1.5 rounded-full shrink-0",
              isActivo
                ? "bg-emerald-500"
                : isInactivo
                  ? "bg-amber-500"
                  : "bg-blue-500",
            )}
          />
          {getStatusLabel(attrs.status, t)}
        </span>
      );
    },
  },
  {
    accessorKey: "attributes.is_employee",
    header: t("members.columns.employment"),
    cell: ({ row }) => {
      const attrs = row.original.attributes;
      return attrs.is_employee ? (
        <div className="flex flex-col gap-1 items-start">
          <Badge
            variant="outline"
            className="bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30 text-xs font-medium text-nowrap"
          >
            <Briefcase className="size-3 mr-1 inline-block" />
            {t("members.columns.employee")}
          </Badge>
          {attrs.position && (
            <span className="text-xs font-medium text-foreground text-nowrap">
              {attrs.position}
            </span>
          )}
          {attrs.employment_status && (
            <Badge
              variant="outline"
              className={cn(
                "text-[10px] py-0 px-1.5 border font-medium mt-0.5 text-nowrap",
                attrs.employment_status === "active"
                  ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
                  : "bg-muted text-muted-foreground border-border",
              )}
            >
              {getEmploymentStatusLabel(attrs.employment_status, t)}
            </Badge>
          )}
        </div>
      ) : (
        <Badge
          variant="outline"
          className="text-xs font-normal text-muted-foreground border-border text-nowrap"
        >
          {t("members.columns.only_member_badge")}
        </Badge>
      );
    },
  },
];
