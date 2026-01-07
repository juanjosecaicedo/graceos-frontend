'use client'

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { DataTable, type DataTableFilter } from "@/components/data-table"
import type { ColumnDef } from "@tanstack/react-table"
import {
  Plus,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Heart,
  Users,
  Briefcase,
  UserCheck,
  FileText
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { apiClient } from "@/lib/api-client"
import { usePermissions } from "@/components/auth/permission-guard"
import { useBreadcrumbs } from "@/context/BreadcrumbContext"

export default function MembersPage() {
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterLevel, setFilterLevel] = useState("all")
  const [filterEmployee, setFilterEmployee] = useState("all")
  const [members, setMembers] = useState<any[]>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { toast } = useToast()
  const router = useRouter()
  const permissions = usePermissions()

  const canEdit = permissions.hasPermission("edit_members")
  const canDelete = permissions.hasPermission("delete_members")


  // Column definitions for the DataTable
  const columns: ColumnDef<any>[] = [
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
                {member.firstName[0]}
                {member.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div>
              <div className="font-medium">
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
              <Badge variant={member.isPastor ? "default" : "outline"}>{member.isPastor ? 'SI' : 'NO'}</Badge>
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
              member.status === "active" ? "default" : member.status === "inactive" ? "secondary" : "outline"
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

  // Filters configuration for the DataTable
  const filters: DataTableFilter[] = [
    {
      key: "status",
      label: "Filtrar por estado",
      value: filterStatus,
      onChange: setFilterStatus,
      options: [
        { label: "Todos", value: "all" },
        { label: "Activos", value: "active" },
        { label: "Inactivos", value: "inactive" },
        { label: "Transferidos", value: "transferred" }
      ]
    },
    {
      key: "spiritualLevel",
      label: "Filtrar por nivel espiritual",
      value: filterLevel,
      onChange: setFilterLevel,
      options: [
        { label: "Todos los niveles", value: "all" },
        { label: "Nuevo Creyente", value: "new_believer" },
        { label: "Creciendo", value: "growing" },
        { label: "Maduro", value: "mature" },
        { label: "Líder", value: "leader" }
      ]
    },
    {
      key: "employee",
      label: "Filtrar por tipo",
      value: filterEmployee,
      onChange: setFilterEmployee,
      options: [
        { label: "Todos", value: "all" },
        { label: "Empleados", value: "employee" },
        { label: "Solo Miembros", value: "member" }
      ]
    }
  ]

  // Load members data on component mount
  useEffect(() => {
    loadMembers()
  }, [])

  const loadMembers = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.members.getAll({ page: 1, perPage: 50 })

      if (response.data) {// Handle both possible response structures
        const membersData = response.data || []
        setMembers(Array.isArray(membersData) ? membersData : [])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar los miembros')
      toast({
        title: "Error",
        description: "No se pudieron cargar los miembros",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (member: any) => {
    router.push(`/members/${member.id}/edit`)
  }

  const handleDelete = async (memberId: string | number) => {
    try {
      await apiClient.members.delete(memberId)
      toast({
        title: "Miembro eliminado",
        description: "El miembro ha sido eliminado del sistema.",
        variant: "destructive",
      })
      loadMembers() // Reload the members list
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Error al eliminar el miembro",
        variant: "destructive",
      })
    }
  }

  const filteredMembers = members.filter((member) => {
    const matchesStatus = filterStatus === "all" || member.status === filterStatus
    const matchesLevel = filterLevel === "all" || member.spiritualLevel === filterLevel
    const matchesEmployee =
      filterEmployee === "all" ||
      (filterEmployee === "employee" && member.isEmployee) ||
      (filterEmployee === "member" && !member.isEmployee)
    return matchesStatus && matchesLevel && matchesEmployee
  })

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
      activo: "Activo",
      inactivo: "Inactivo",
      terminado: "Terminado",
      en_licencia: "En Licencia",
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

  /*useEffect(() => {
    if (selectedMember) {
      console.log("Datos del formulario:", memberForm.watch());
      console.log("Errores del formulario:", memberForm.formState.errors);
    }
  }, [memberForm.watch(), memberForm.formState.errors]);
*/


  // Estadísticas calculadas
  const totalMembers = members.length
  const baptizedMembers = members.filter((m) => m.baptized).length
  const employees = members.filter((m) => m.isEmployee).length
  const newBelievers = members.filter((m) => m.spiritualLevel === "new_believer").length

  const { setBreadcrumbs } = useBreadcrumbs()
  useEffect(() => {
    setBreadcrumbs([{
      label: "Miembros",
    }])
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Miembros</h1>
            <p className="text-muted-foreground">Cargando miembros...</p>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando datos...</p>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Miembros</h1>
            <p className="text-muted-foreground">Error al cargar los miembros</p>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={loadMembers}>Reintentar</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Miembros</h1>
          <p className="text-muted-foreground">Gestión completa de miembros de la iglesia</p>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Miembros</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMembers}</div>
            <p className="text-xs text-muted-foreground">Miembros registrados</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bautizados</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{baptizedMembers}</div>
            <p className="text-xs text-muted-foreground">
              {Math.round((baptizedMembers / totalMembers) * 100)}% del total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Empleados</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employees}</div>
            <p className="text-xs text-muted-foreground">Personal de la iglesia</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nuevos Creyentes</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{newBelievers}</div>
            <p className="text-xs text-muted-foreground">En crecimiento</p>
          </CardContent>
        </Card>
      </div>

      {/* DataTable with integrated filters and actions */}
      <DataTable
        columns={columns}
        data={filteredMembers}
        searchKey="firstName"
        searchPlaceholder="Buscar miembros..."
        filters={filters}
        loading={loading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        showConfirmOnDelete={true}
        enableColumnVisibility={true}
        onRefresh={loadMembers}
        toolbar={
          <div className="flex gap-2">
            <Button onClick={() => router.push("/members/create")}>
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Miembro
            </Button>
          </div>
        }
        enableSelection={false}
        enableSorting={true}
        emptyMessage="No se encontraron miembros."
      />
    </div>
  )
}
