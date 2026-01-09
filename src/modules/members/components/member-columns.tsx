"use client"

import { ColumnDef } from "@tanstack/react-table"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Calendar, Briefcase, FileText, Mail, Phone, MapPin } from "lucide-react"
import { Member } from "@/modules/members/types/members"

const getLevelLabel = (level: string) => {
  const levels: Record<string, string> = {
    new_believer: "Nuevo Creyente",
    growing: "Creciendo",
    mature: "Maduro",
    leader: "Líder",
  }
  return levels[level] || level
}

const getStatusLabel = (status: string) => {
  const statuses: Record<string, string> = {
    activo: "Activo",
    inactivo: "Inactivo",
    transferido: "Transferido",
  }
  return statuses[status] || status
}

const getEmploymentStatusLabel = (status: string) => {
  const statuses: Record<string, string> = {
    active: "Activo",
    inactive: "Inactivo",
    terminated: "Terminado",
    on_leave: "En Licencia",
  }
  return statuses[status] || status
}

const getDocumentTypeLabel = (type: string) => {
  const types: Record<string, string> = {
    cedula: "Cédula",
    pasaporte: "Pasaporte",
    cedula_extranjeria: "Cédula de Extranjería",
    tarjeta_identidad: "Tarjeta de Identidad",
    otro: "Otro",
  }
  return types[type] || type
}

export const columns: ColumnDef<Member>[] = [
  {
    accessorKey: "firstName",
    header: "Miembro",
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
              Miembro desde {member.membershipDate}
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
    header: "Documento",
    cell: ({ row }) => {
      const member = row.original
      return member.documentType && member.documentNumber ? (
        <div className="space-y-1">
          <div className="flex items-center text-sm">
            <FileText className="mr-1 h-3 w-3" />
            {getDocumentTypeLabel(member.documentType)}
          </div>
          <div className="text-sm font-mono text-muted-foreground">{member.documentNumber}</div>
        </div>
      ) : (
        <span className="text-sm text-muted-foreground">Sin documento</span>
      )
    }
  },
  {
    accessorKey: "email",
    header: "Contacto",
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
    header: "Información Ministerial",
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
            {getLevelLabel(member.spiritualLevel)}
          </Badge>
          <div className="flex items-center gap-2">
            <Badge variant={member.baptized ? "default" : "outline"}>
              {member.baptized ? "Bautizado" : "No Bautizado"}
            </Badge>
          </div>
          <div>
            <Badge variant={member.isPastor ? "default" : "outline"}>{member.isPastor ? 'Pastor' : 'Miembro'}</Badge>
          </div>
          {member.baptized && member.baptismDate && (
            <div className="text-xs text-muted-foreground text-nowrap">Bautizado: {member.baptismDate}</div>
          )}
        </div>
      )
    }
  },
  {
    accessorKey: "teams",
    header: "Equipos",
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
            <span className="text-sm text-muted-foreground">Sin equipo</span>
          )}
        </div>
      )
    }
  },
  {
    accessorKey: "status",
    header: "Estado",
    cell: ({ row }) => {
      const member = row.original
      return (
        <Badge
          variant={
            member.status === "activo" ? "default" : member.status === "inactivo" ? "secondary" : "outline"
          }
        >
          {getStatusLabel(member.status)}
        </Badge>
      )
    }
  },
  {
    accessorKey: "isEmployee",
    header: "Empleo",
    cell: ({ row }) => {
      const member = row.original
      return member.isEmployee ? (
        <div className="space-y-1">
          <Badge variant="default" className="bg-blue-600">
            Empleado
          </Badge>
          {member.position && <div className="text-xs text-muted-foreground">{member.position}</div>}
          {member.department && <div className="text-xs text-muted-foreground">{member.department}</div>}
          {member.employmentStatus && (
            <Badge
              variant={member.employmentStatus === "active" ? "default" : "outline"}
              className="text-xs"
            >
              {getEmploymentStatusLabel(member.employmentStatus)}
            </Badge>
          )}
        </div>
      ) : (
        <Badge variant="outline" className="text-nowrap">Solo Miembro</Badge>
      )
    }
  },
]
