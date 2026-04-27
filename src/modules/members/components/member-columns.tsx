"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Calendar, Briefcase, FileText, Mail, Phone, MapPin } from "lucide-react"
import { Member } from "@/modules/members/types/members"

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
    cedula: t("members.document_type.cedula"),
    pasaporte: t("members.document_type.pasaporte"),
    cedula_extranjeria: t("members.document_type.cedula_extranjeria"),
    tarjeta_identidad: t("members.document_type.tarjeta_identidad"),
    otro: t("members.document_type.otro"),
  }
  return types[type] || type
}

export const getColumns = (t: any): ColumnDef<Member>[] => [
  {
    accessorKey: "firstName",
    header: t("members.columns.member"),
    cell: ({ row }) => {
      const member = row.original
      return (
        <div className="flex items-center space-x-3">
          <Avatar>
            <AvatarFallback style={{
              backgroundColor: member.color || "#ccc",
            }}>
              {member.firstName?.[0]}
              {member.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div>
            <div className="font-medium text-nowrap">
              {member.firstName} {member.lastName}
            </div>
            <div className="text-sm text-muted-foreground flex items-center text-nowrap">
              <Calendar className="mr-1 h-3 w-3" />
              {t("members.columns.member_since", { date: member.membershipDate })}
            </div>
            {member.isEmployee && member.employeeId && (
              <div className="text-sm text-blue-600 flex items-center">
                <Briefcase className="mr-1 h-3 w-3" />
                {member.employeeId}
              </div>
            )}
          </div>
        </div>
      )
    }
  },
  {
    accessorKey: "documentType",
    header: t("members.columns.document"),
    cell: ({ row }) => {
      const member = row.original
      return member.documentType && member.documentNumber ? (
        <div className="space-y-1">
          <div className="flex items-center text-sm">
            <FileText className="mr-1 h-3 w-3" />
            {getDocumentTypeLabel(member.documentType, t)}
          </div>
          <div className="text-sm font-mono text-muted-foreground">{member.documentNumber}</div>
        </div>
      ) : (
        <span className="text-sm text-muted-foreground">{t("members.columns.no_document")}</span>
      )
    }
  },
  {
    accessorKey: "email",
    header: t("members.columns.contact"),
    cell: ({ row }) => {
      const member = row.original
      return (
        <div className="space-y-1">
          {member.email && (
            <div className="flex items-center text-sm">
              <Mail className="mr-1 h-3 w-3" />
              {member.email}
            </div>
          )}
          {member.phone && (
            <div className="flex items-center text-sm text-muted-foreground">
              <Phone className="mr-1 h-3 w-3" />
              {member.phone}
            </div>
          )}
          {member.address && (
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="mr-1 h-3 w-3" />
              {member.address}
            </div>
          )}
        </div>
      )
    }
  },
  {
    accessorKey: "spiritualLevel",
    header: t("members.columns.ministerial_info"),
    cell: ({ row }) => {
      const member = row.original
      return (
        <div className="space-y-1">
          <Badge
            variant={
              member.spiritualLevel === "leader"
                ? "default"
                : member.spiritualLevel === "mature"
                  ? "secondary"
                  : "outline"
            }
          >
            {getLevelLabel(member.spiritualLevel, t)}
          </Badge>
          <div className="flex items-center gap-2">
            <Badge variant={member.baptized ? "default" : "outline"}>
              {member.baptized ? t("members.columns.baptized") : t("members.columns.not_baptized")}
            </Badge>
          </div>
          <div>
            <Badge variant={member.isPastor ? "default" : "outline"}>{member.isPastor ? t("members.columns.pastor") : t("members.columns.only_member")}</Badge>
          </div>
          {member.baptized && member.baptismDate && (
            <div className="text-xs text-muted-foreground text-nowrap">
              {t("members.columns.baptized_date", { date: member.baptismDate })}
            </div>
          )}
        </div>
      )
    }
  },
  {
    accessorKey: "teams",
    header: t("members.columns.teams"),
    cell: ({ row }) => {
      const member = row.original
      return (
        <div className="space-y-1">
          {member.teams && member.teams.length > 0 ? (
            member.teams.map((team: any, index: number) => (
              <div key={index} className="flex items-center gap-1">
                <Badge variant="outline" className="text-xs text-nowrap">
                  <span className="w-3 h-3 rounded-full mr-2" style={{
                    backgroundColor: team.color || "#ccc",
                  }}></span> {team.name}
                </Badge>
              </div>
            ))
          ) : (
            <span className="text-sm text-muted-foreground">{t("members.columns.no_team")}</span>
          )}
        </div>
      )
    }
  },
  {
    accessorKey: "status",
    header: t("members.columns.status"),
    cell: ({ row }) => {
      const member = row.original
      return (
        <Badge
          variant={
            member.status === "activo" ? "default" : member.status === "inactivo" ? "secondary" : "outline"
          }
        >
          {getStatusLabel(member.status, t)}
        </Badge>
      )
    }
  },
  {
    accessorKey: "isEmployee",
    header: t("members.columns.employment"),
    cell: ({ row }) => {
      const member = row.original
      return member.isEmployee ? (
        <div className="space-y-1">
          <Badge variant="default" className="bg-blue-600">
            {t("members.columns.employee")}
          </Badge>
          {member.position && <div className="text-xs text-muted-foreground">{member.position}</div>}
          {member.department && <div className="text-xs text-muted-foreground">{member.department}</div>}
          {member.employmentStatus && (
            <Badge
              variant={member.employmentStatus === "active" ? "default" : "outline"}
              className="text-xs"
            >
              {getEmploymentStatusLabel(member.employmentStatus, t)}
            </Badge>
          )}
        </div>
      ) : (
        <Badge variant="outline" className="text-nowrap">{t("members.columns.only_member_badge")}</Badge>
      )
    }
  },
]
