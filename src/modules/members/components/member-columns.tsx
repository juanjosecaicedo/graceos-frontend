"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Calendar, Briefcase, FileText, Mail, Phone, MapPin } from "lucide-react"
import { MemberResource } from "@/modules/members/types/members"

const getLevelLabel = (level: string, t: any) => {
  const levels: Record<string, string> = {
    new_believer: t("members.filters.new_believer"),
    growing: t("members.filters.growing"),
    mature: t("members.filters.mature"),
    leader: t("members.filters.leader"),
  }
  return levels[level] || level
}

const getStatusLabel = (status: string, t: any) => {
  const statuses: Record<string, string> = {
    activo: t("members.filters.active"),
    inactivo: t("members.filters.inactive"),
    transferido: t("members.filters.transferred"),
    active: t("members.filters.active"),
    inactive: t("members.filters.inactive"),
    transferred: t("members.filters.transferred"),
  }
  return statuses[status] || status
}

const getEmploymentStatusLabel = (status: string, t: any) => {
  const statuses: Record<string, string> = {
    active: t("members.status.active"),
    inactive: t("members.status.inactive"),
    terminated: t("members.status.terminated"),
    on_leave: t("members.status.on_leave"),
  }
  return statuses[status] || status
}

const getDocumentTypeLabel = (type: string, t: any) => {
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
  }
  return types[type] || type
}

export const getColumns = (t: any): ColumnDef<MemberResource>[] => [
  {
    accessorKey: "attributes.first_name",
    header: t("members.columns.member"),
    cell: ({ row }) => {
      const attrs = row.original.attributes
      return (
        <div className="flex items-center space-x-3">
          <Avatar>
            <AvatarFallback style={{
              backgroundColor: attrs.color || "#ccc",
            }}>
              {attrs.first_name?.[0]}
              {attrs.last_name?.[0]}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium text-nowrap">
              {attrs.first_name} {attrs.last_name}
            </div>
            <div className="text-sm text-muted-foreground flex items-center text-nowrap">
              <Calendar className="mr-1 h-3 w-3" />
              {t("members.columns.member_since", { date: attrs.membership_date })}
            </div>
            {attrs.is_employee && attrs.employee_id && (
              <div className="text-sm text-blue-600 flex items-center">
                <Briefcase className="mr-1 h-3 w-3" />
                {attrs.employee_id}
              </div>
            )}
          </div>
        </div>
      )
    }
  },
  {
    accessorKey: "attributes.church.data.name",
    header: t("members.columns.church"),
    cell: ({ row }) => {
      const attrs = row.original.attributes
      return (
        <div>
          <div className="font-medium text-nowrap">
            {attrs.church.data.name}
          </div>
          <div className="text-sm text-muted-foreground flex items-center text-nowrap">
            <MapPin className="mr-1 h-3 w-3" />
            {attrs.church.data.address}
          </div>
          <div className="text-sm text-muted-foreground flex items-center text-nowrap">
            <Mail className="mr-1 h-3 w-3" />
            {attrs.church.data.email || t("members.columns.no_email")}
          </div>
        </div>
      )
    }
  },
  {
    accessorKey: "attributes.document_type",
    header: t("members.columns.document"),
    cell: ({ row }) => {
      const attrs = row.original.attributes
      return attrs.document_type && attrs.document_number ? (
        <div className="space-y-1">
          <div className="flex items-center text-sm">
            <FileText className="mr-1 h-3 w-3" />
            {getDocumentTypeLabel(attrs.document_type, t)}
          </div>
          <div className="text-sm font-mono text-muted-foreground">{attrs.document_number}</div>
        </div>
      ) : (
        <span className="text-sm text-muted-foreground">{t("members.columns.no_document")}</span>
      )
    }
  },
  {
    accessorKey: "attributes.email",
    header: t("members.columns.contact"),
    cell: ({ row }) => {
      const attrs = row.original.attributes
      return (
        <div className="space-y-1">
          {attrs.email && (
            <div className="flex items-center text-sm">
              <Mail className="mr-1 h-3 w-3" />
              {attrs.email}
            </div>
          )}
          {attrs.phone && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Phone className="mr-1 h-3 w-3" />
              {attrs.phone}
            </div>
          )}
          {attrs.address && (
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="mr-1 h-3 w-3" />
              {attrs.address}
            </div>
          )}
        </div>
      )
    }
  },
  {
    accessorKey: "attributes.spiritual_level",
    header: t("members.columns.ministerial_info"),
    cell: ({ row }) => {
      const attrs = row.original.attributes
      return (
        <div className="space-y-1">
          <Badge
            variant={
              attrs.spiritual_level === "leader"
                ? "default"
                : attrs.spiritual_level === "mature"
                  ? "secondary"
                  : "outline"
            }
          >
            {getLevelLabel(attrs.spiritual_level, t)}
          </Badge>
          <div className="flex items-center gap-2">
            <Badge variant={attrs.baptized ? "default" : "outline"}>
              {attrs.baptized ? t("members.columns.baptized") : t("members.columns.not_baptized")}
            </Badge>
          </div>
          <div>
            <Badge variant={attrs.is_pastor ? "default" : "outline"}>
              {attrs.is_pastor ? t("members.columns.pastor") : t("members.columns.only_member")}
            </Badge>
          </div>
          {attrs.baptized && attrs.baptism_date && (
            <div className="text-xs text-muted-foreground text-nowrap">
              {t("members.columns.baptized_date", { date: attrs.baptism_date })}
            </div>
          )}
        </div>
      )
    }
  },
  {
    accessorKey: "id",
    header: t("members.columns.status"),
    cell: ({ row }) => {
      const attrs = row.original.attributes
      return (
        <Badge
          variant={
            attrs.status === "active" || attrs.status === "activo"
              ? "default"
              : attrs.status === "inactive" || attrs.status === "inactivo"
                ? "secondary"
                : "outline"
          }
        >
          {getStatusLabel(attrs.status, t)}
        </Badge>
      )
    }
  },
  {
    accessorKey: "attributes.is_employee",
    header: t("members.columns.employment"),
    cell: ({ row }) => {
      const attrs = row.original.attributes
      return attrs.is_employee ? (
        <div className="space-y-1">
          <Badge variant="default" className="bg-blue-600">
            {t("members.columns.employee")}
          </Badge>
          {attrs.position && <div className="text-xs text-muted-foreground">{attrs.position}</div>}
          {attrs.department && <div className="text-xs text-muted-foreground">{attrs.department}</div>}
          {attrs.employment_status && (
            <Badge
              variant={attrs.employment_status === "active" ? "default" : "outline"}
              className="text-xs"
            >
              {getEmploymentStatusLabel(attrs.employment_status, t)}
            </Badge>
          )}
        </div>
      ) : (
        <Badge variant="outline" className="text-nowrap">{t("members.columns.only_member_badge")}</Badge>
      )
    }
  },
]
