"use client"

import {useState, useEffect} from "react"
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {Badge} from "@/components/ui/badge"
import {Avatar, AvatarFallback} from "@/components/ui/avatar"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {
  Dialog, DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {Textarea} from "@/components/ui/textarea"
import {Checkbox} from "@/components/ui/checkbox"
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs"
import {DataTable, type DataTableFilter} from "@/components/data-table"
import type {ColumnDef} from "@tanstack/react-table"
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
  Award,
  FileText, Crown, Settings, EyeIcon, LockIcon,
} from "lucide-react"
import {useToast} from "@/hooks/use-toast"
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {
  memberSchema,
  type MemberFormData,
  memberTeamSchema,
  type MemberTeamFormData,
  memberPasswordSchema, MemberPasswordFormData
} from "@/lib/validations"
import {apiClient, PaginatedResponse} from "@/lib/api-client"
import {cn, DEFAULT_COLOR, formatToDateInput} from "@/lib/utils";
import {usePermissions} from "@/components/auth/permission-guard"
import {ColorSelectField} from "@/components/forms/ColorSelectField";
import {Form} from "@/components/ui/form";
import PasswordField from "@/components/forms/PasswordField";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip";

interface Role {
  id: number
  name: string
  color: string
  isSystemRole?: boolean
}


export default function MembersPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isDialogOpenPass, setIsDialogOpenPass] = useState(false)
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState<any>(null)
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterLevel, setFilterLevel] = useState("all")
  const [filterEmployee, setFilterEmployee] = useState("all")
  const [members, setMembers] = useState<any[]>([])
  const [teams, setTeams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [roles, setRoles] = useState<Role[]>([])
  const {toast} = useToast()
  const [memberId, setMemberId] = useState<number | null>(null)

  const permissions = usePermissions()

  const canEdit = permissions.hasPermission("edit_members")
  const canDelete = permissions.hasPermission("delete_members")


  // Configurar react-hook-form con Zod para miembros
  const memberForm = useForm({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      documentType: undefined,
      documentNumber: "",
      email: "",
      phone: "",
      address: "",
      birthDate: "",
      gender: undefined,
      maritalStatus: undefined,
      membershipDate: new Date().toISOString().split("T")[0],
      baptized: false,
      isPastor: false,
      baptismDate: "",
      spiritualLevel: "new_believer",
      isEmployee: false,
      employeeId: "",
      position: "",
      department: "",
      hireDate: "",
      salary: undefined,
      employmentStatus: "activo",
      skills: "",
      availability: "",
      emergencyContact: "",
      status: "activo",
      notes: "",
      color: "#3B82F6"
    },
  })

  // Configurar react-hook-form para equipos
  const teamForm = useForm<MemberTeamFormData>({
    resolver: zodResolver(memberTeamSchema),
    defaultValues: {
      memberId: 0,
      teamId: 0,
      role: "",
      joinDate: new Date().toISOString().split("T")[0],
      notes: "",
    },
  })

  // Column definitions for the DataTable
  const columns: ColumnDef<any>[] = [
    {
      accessorKey: "firstName",
      header: "Miembro",
      cell: ({row}) => {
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
                <Calendar className="mr-1 h-3 w-3"/>
                Miembro desde {member.membershipDate}
              </div>
              {member.isEmployee && member.employeeId && (
                <div className="text-sm text-blue-600 flex items-center">
                  <Briefcase className="mr-1 h-3 w-3"/>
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
      cell: ({row}) => {
        const member = row.original
        return member.documentType && member.documentNumber ? (
          <div className="space-y-1">
            <div className="flex items-center text-sm">
              <FileText className="mr-1 h-3 w-3"/>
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
      cell: ({row}) => {
        const member = row.original
        return (
          <div className="space-y-1">
            {member.email && (
              <div className="flex items-center text-sm">
                <Mail className="mr-1 h-3 w-3"/>
                {member.email}
              </div>
            )}
            {member.phone && (
              <div className="flex items-center text-sm text-muted-foreground">
                <Phone className="mr-1 h-3 w-3"/>
                {member.phone}
              </div>
            )}
            {member.address && (
              <div className="flex items-center text-sm text-muted-foreground">
                <MapPin className="mr-1 h-3 w-3"/>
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
      cell: ({row}) => {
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
      accessorKey: "roleId",
      header: "Rol",
      cell: ({row}) => {
        const {role} = row.original

        return (
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 rounded-full" style={{backgroundColor: role?.color}}/>
            <Badge
              variant={role?.isSystemRole ? "default" : "secondary"}
              className="flex items-center space-x-1"
            >
              {role?.isSystemRole ? <Crown className="h-3 w-3"/> : <Settings className="h-3 w-3"/>}
              <span>{role?.name}</span>
            </Badge>
          </div>
        )
      }
    },
    {
      accessorKey: "teams",
      header: "Equipos",
      cell: ({row}) => {
        const member = row.original
        return (
          <div className="space-y-1">
            {member.teams && member.teams.length > 0 ? (
              member.teams.map((team: any, index: number) => (
                <div key={index} className="flex items-center gap-1">
                  <Badge variant="outline" className="text-xs">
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
      cell: ({row}) => {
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
      cell: ({row}) => {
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
    }, {
      accessorKey: 'change_password',
      header: '',
      cell: ({row}) => {
        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" onClick={() => {
                setMemberId(row.original.id)
                setIsDialogOpenPass(true)
              }}>
                <LockIcon />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Cambiar contraseña</p>
            </TooltipContent>
          </Tooltip>
        )
      }
    }
  ]

  // Filters configuration for the DataTable
  const filters: DataTableFilter[] = [
    {
      key: "status",
      label: "Filtrar por estado",
      value: filterStatus,
      onChange: setFilterStatus,
      options: [
        {label: "Todos", value: "all"},
        {label: "Activos", value: "active"},
        {label: "Inactivos", value: "inactive"},
        {label: "Transferidos", value: "transferred"}
      ]
    },
    {
      key: "spiritualLevel",
      label: "Filtrar por nivel espiritual",
      value: filterLevel,
      onChange: setFilterLevel,
      options: [
        {label: "Todos los niveles", value: "all"},
        {label: "Nuevo Creyente", value: "new_believer"},
        {label: "Creciendo", value: "growing"},
        {label: "Maduro", value: "mature"},
        {label: "Líder", value: "leader"}
      ]
    },
    {
      key: "employee",
      label: "Filtrar por tipo",
      value: filterEmployee,
      onChange: setFilterEmployee,
      options: [
        {label: "Todos", value: "all"},
        {label: "Empleados", value: "employee"},
        {label: "Solo Miembros", value: "member"}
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
      const response = await apiClient.members.getAll({page: 1, perPage: 50})

      if (response.data) {// Handle both possible response structures
        const membersData = response.data.data || response.data || []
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

  // Función para manejar el envío del formulario de miembros
  const handleMemberSubmit = async (data: MemberFormData) => {
    try {
      console.log(data)
      if (selectedMember) {
        // Update existing member
        await apiClient.members.update(selectedMember.id, data)
        toast({
          title: "Miembro actualizado",
          description: "Los datos del miembro han sido actualizados exitosamente.",
        })
      } else {
        // Create new member
        await apiClient.members.create(data)
        toast({
          title: "Miembro registrado",
          description: "El nuevo miembro ha sido registrado exitosamente.",
        })
      }
      // Reset form and close dialog
      setIsDialogOpen(false)
      setSelectedMember(null)
      memberForm.reset()
      loadMembers() // Reload the members list
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Error al procesar la solicitud",
        variant: "destructive",
      })
    }
  }

  // Función para manejar el envío del formulario de equipos
  const handleTeamSubmit = (data: MemberTeamFormData) => {
    console.log("Team assignment data:", data)
    toast({
      title: "Miembro asignado al equipo",
      description: "El miembro ha sido asignado al equipo exitosamente.",
    })
    setIsTeamDialogOpen(false)
    teamForm.reset()
  }

  const handleEdit = (member: any) => {
    setSelectedMember(member)
    memberForm.reset({
      firstName: member.firstName,
      lastName: member.lastName,
      documentType: member.documentType,
      documentNumber: member.documentNumber,
      email: member.email,
      phone: member.phone,
      address: member.address,
      birthDate: formatToDateInput(member.birthDate),
      gender: member.gender,
      maritalStatus: member.maritalStatus,
      membershipDate: formatToDateInput(member.membershipDate),
      baptized: member.baptized,
      isPastor: member.isPastor,
      baptismDate: formatToDateInput(member.baptismDate) || undefined,
      spiritualLevel: member.spiritualLevel,
      isEmployee: member.isEmployee,
      employeeId: member.employeeId,
      position: member.position,
      department: member.department,
      hireDate: formatToDateInput(member.hireDate) || undefined,
      salary: member.salary || undefined,
      employmentStatus: member.employmentStatus || undefined,
      skills: member.skills,
      availability: member.availability,
      emergencyContact: member.emergencyContact,
      status: member.status,
      notes: member.notes,
      color: member.color || DEFAULT_COLOR,
      roleId: member.roleId.toString(),
    })
    setIsDialogOpen(true)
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
  const fetchRoles = async () => {
    try {
      const response = await fetch('/api/roles')
      if (!response.ok) throw new Error('Failed to fetch roles')

      const data: PaginatedResponse<Role> = await response.json()
      setRoles(data.data)
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los roles",
        variant: "destructive",
      })
    }
  }

  useEffect(() => {
    fetchRoles()
  }, [])


  // Estadísticas calculadas
  const totalMembers = members.length
  const baptizedMembers = members.filter((m) => m.baptized).length
  const employees = members.filter((m) => m.isEmployee).length
  const newBelievers = members.filter((m) => m.spiritualLevel === "new_believer").length

  const formPassword = useForm({
    resolver: zodResolver(memberPasswordSchema),
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  })

  const changePassword = async (data: MemberPasswordFormData) => {
    try {
      const response = await fetch(`/api/members/change-password/${memberId}`, {
        method: 'POST',
        body: JSON.stringify(data)
      })
      if (!response.ok) throw new Error('No se pudo cambiar la contraseña')
      const json = await response.json()
      if (json.error) throw new Error(json.error)
      setIsDialogOpenPass(false)
      setMemberId(null)
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : "Error al cambiar la contraseña",
        variant: "destructive",
      })
    } finally {

    }
  }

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
            <Users className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalMembers}</div>
            <p className="text-xs text-muted-foreground">Miembros registrados</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bautizados</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground"/>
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
            <Briefcase className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{employees}</div>
            <p className="text-xs text-muted-foreground">Personal de la iglesia</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nuevos Creyentes</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{newBelievers}</div>
            <p className="text-xs text-muted-foreground">En crecimiento</p>
          </CardContent>
        </Card>
      </div>

      {/* Cambiar contraseña */}

      <Dialog open={isDialogOpenPass} onOpenChange={setIsDialogOpenPass}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cambiar contraseña</DialogTitle>
            <DialogDescription>
              Modifica la contraseña del miembro
            </DialogDescription>
          </DialogHeader>

          <Form {...formPassword}>
            <form onSubmit={formPassword.handleSubmit(changePassword)} className="space-y-3">
              <PasswordField className={cn(formPassword.formState.errors.password ? "border-red-500" : "")}
                             control={formPassword.control} name="password" label="Contraseña"/>
              <PasswordField className={cn(formPassword.formState.errors.confirmPassword ? "border-red-500" : "")}
                             control={formPassword.control} name="confirmPassword" label="Confirmar contraseña"/>
              <DialogFooter className="sm:justify-end mt-5 gap-2">
                <DialogClose asChild>
                  <Button type="button" variant="secondary">
                    Cancelar
                  </Button>
                </DialogClose>
                <Button type="submit" disabled={formPassword.formState.isSubmitting}>
                  {formPassword.formState.isSubmitting
                    ? "Guardando..."
                    : "Actualizar Contraseña"
                  }
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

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
        onRefresh={loadMembers}
        toolbar={
          <div className="flex gap-2">
            <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="hidden">
                  <Award className="mr-2 h-4 w-4"/>
                  Asignar a Equipo
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Asignar Miembro a Equipo</DialogTitle>
                  <DialogDescription>
                    Asigna un miembro a un equipo específico con su rol y fecha de ingreso.
                  </DialogDescription>
                </DialogHeader>
                <Form {...teamForm}>
                  <form onSubmit={teamForm.handleSubmit(handleTeamSubmit)}>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="memberId">Miembro</Label>
                        <Select
                          value={teamForm.watch("memberId")?.toString()}
                          onValueChange={(value) => teamForm.setValue("memberId", Number.parseInt(value))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar miembro"/>
                          </SelectTrigger>
                          <SelectContent>
                            {members.map((member) => (
                              <SelectItem key={member.id} value={member.id.toString()}>
                                {member.firstName} {member.lastName}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="teamId">Equipo</Label>
                        <Select
                          value={teamForm.watch("teamId")?.toString()}
                          onValueChange={(value) => teamForm.setValue("teamId", Number.parseInt(value))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar equipo"/>
                          </SelectTrigger>
                          <SelectContent>
                            {teams.map((team) => (
                              <SelectItem key={team.id} value={team.id.toString()}>
                                {team.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="role">Rol en el equipo</Label>
                        <Select value={teamForm.watch("role")}
                                onValueChange={(value) => teamForm.setValue("role", value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar rol"/>
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="member">Miembro</SelectItem>
                            <SelectItem value="leader">Líder</SelectItem>
                            <SelectItem value="assistant">Asistente</SelectItem>
                            <SelectItem value="coordinator">Coordinador</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="joinDate">Fecha de ingreso</Label>
                        <Input id="joinDate" type="date" {...teamForm.register("joinDate")} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="notes">Notas</Label>
                        <Textarea id="notes" placeholder="Notas adicionales..." {...teamForm.register("notes")} />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="submit">Asignar al Equipo</Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setSelectedMember(null)
                    memberForm.reset()
                  }}
                >
                  <Plus className="mr-2 h-4 w-4"/>
                  Nuevo Miembro
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{selectedMember ? "Editar Miembro" : "Registrar Nuevo Miembro"}</DialogTitle>
                  <DialogDescription>
                    {selectedMember
                      ? "Actualiza la información del miembro seleccionado."
                      : "Registra un nuevo miembro de la iglesia con toda su información."}
                  </DialogDescription>
                </DialogHeader>
                <Form {...memberForm}>
                  <form onSubmit={memberForm.handleSubmit(handleMemberSubmit)}>
                    <Tabs defaultValue="personal" className="w-full">
                      <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="personal">Personal</TabsTrigger>
                        <TabsTrigger value="ministerial">Ministerial</TabsTrigger>
                        <TabsTrigger value="employment">Empleo</TabsTrigger>
                        <TabsTrigger value="additional">Adicional</TabsTrigger>
                      </TabsList>

                      <TabsContent value="personal" className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="firstName">Nombre *</Label>
                            <Input
                              id="firstName"
                              {...memberForm.register("firstName")}
                              className={memberForm.formState.errors.firstName ? "border-red-500" : ""}
                            />
                            {memberForm.formState.errors.firstName && (
                              <p className="text-sm text-red-500">{memberForm.formState.errors.firstName.message}</p>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="lastName">Apellido *</Label>
                            <Input
                              id="lastName"
                              {...memberForm.register("lastName")}
                              className={memberForm.formState.errors.lastName ? "border-red-500" : ""}
                            />
                            {memberForm.formState.errors.lastName && (
                              <p className="text-sm text-red-500">{memberForm.formState.errors.lastName.message}</p>
                            )}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="documentType">Tipo de Documento</Label>
                            <Select
                              value={memberForm.watch("documentType")}
                              onValueChange={(value) => memberForm.setValue("documentType", value as any)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar tipo"/>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="cedula">Cédula</SelectItem>
                                <SelectItem value="pasaporte">Pasaporte</SelectItem>
                                <SelectItem value="cedula_extranjeria">Cédula de Extranjería</SelectItem>
                                <SelectItem value="tarjeta_identidad">Tarjeta de Identidad</SelectItem>
                                <SelectItem value="otro">Otro</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="documentNumber">Número de Documento</Label>
                            <Input
                              id="documentNumber"
                              {...memberForm.register("documentNumber")}
                              placeholder="Ej: 12345678"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" {...memberForm.register("email")} />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="phone">Teléfono</Label>
                            <Input id="phone" {...memberForm.register("phone")} />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="address">Dirección</Label>
                          <Input id="address" {...memberForm.register("address")} />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="birthDate">Fecha de Nacimiento</Label>
                            <Input id="birthDate" type="date" {...memberForm.register("birthDate")} />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="gender">Género</Label>
                            <Select
                              value={memberForm.watch("gender")}
                              onValueChange={(value) => memberForm.setValue("gender", value as any)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar"/>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="masculino">Masculino</SelectItem>
                                <SelectItem value="femenino">Femenino</SelectItem>
                                <SelectItem value="otro">Otro</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="maritalStatus">Estado Civil</Label>
                            <Select
                              value={memberForm.watch("maritalStatus")}
                              onValueChange={(value) => memberForm.setValue("maritalStatus", value as any)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar"/>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="soltero">Soltero</SelectItem>
                                <SelectItem value="casado">Casado</SelectItem>
                                <SelectItem value="divorciado">Divorciado</SelectItem>
                                <SelectItem value="viudo">Viudo</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <ColorSelectField control={memberForm.control} name="color" label="Color"/>
                        </div>
                      </TabsContent>

                      <TabsContent value="ministerial" className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="membershipDate">Fecha de Membresía *</Label>
                            <Input
                              id="membershipDate"
                              type="date"
                              {...memberForm.register("membershipDate")}
                              className={memberForm.formState.errors.membershipDate ? "border-red-500" : ""}
                            />
                            {memberForm.formState.errors.membershipDate && (
                              <p
                                className="text-sm text-red-500">{memberForm.formState.errors.membershipDate.message}</p>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="spiritualLevel">Nivel Espiritual *</Label>
                            <Select
                              value={memberForm.watch("spiritualLevel")}
                              onValueChange={(value) => memberForm.setValue("spiritualLevel", value as any)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar nivel"/>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="new_believer">Nuevo Creyente</SelectItem>
                                <SelectItem value="growing">Creciendo</SelectItem>
                                <SelectItem value="mature">Maduro</SelectItem>
                                <SelectItem value="leader">Líder</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="baptized"
                            checked={memberForm.watch("baptized")}
                            onCheckedChange={(checked) => memberForm.setValue("baptized", checked as boolean)}
                          />
                          <Label htmlFor="baptized">¿Está bautizado?</Label>
                        </div>
                        {memberForm.watch("baptized") && (
                          <div className="space-y-2">
                            <Label htmlFor="baptismDate">Fecha de Bautismo</Label>
                            <Input id="baptismDate" type="date" {...memberForm.register("baptismDate")} />
                          </div>
                        )}

                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="isPastor"
                            checked={memberForm.watch("isPastor")}
                            onCheckedChange={(checked) => memberForm.setValue("isPastor", checked as boolean)}
                          />
                          <Label htmlFor="isPastor">¿Es pastor?</Label>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="skills">Habilidades y Talentos</Label>
                          <Textarea
                            id="skills"
                            placeholder="Ej: Guitarra, Canto, Organización, Liderazgo..."
                            {...memberForm.register("skills")}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="availability">Disponibilidad</Label>
                          <Textarea
                            id="availability"
                            placeholder="Ej: Domingos, Miércoles por la noche, Sábados..."
                            {...memberForm.register("availability")}
                          />
                        </div>
                      </TabsContent>

                      <TabsContent value="employment" className="space-y-4">
                        <div className="flex items-center space-x-2">
                          <Checkbox
                            id="isEmployee"
                            checked={memberForm.watch("isEmployee")}
                            onCheckedChange={(checked) => memberForm.setValue("isEmployee", checked as boolean)}
                          />
                          <Label htmlFor="isEmployee">¿Es empleado de la iglesia?</Label>
                        </div>

                        {memberForm.watch("isEmployee") && (
                          <>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="employeeId">ID de Empleado</Label>
                                <Input id="employeeId" {...memberForm.register("employeeId")} placeholder="EMP001"/>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="hireDate">Fecha de Contratación</Label>
                                <Input id="hireDate" type="date" {...memberForm.register("hireDate")} />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="position">Posición</Label>
                                <Input
                                  id="position"
                                  {...memberForm.register("position")}
                                  placeholder="Coordinador de Música"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="department">Departamento</Label>
                                <Input
                                  id="department"
                                  {...memberForm.register("department")}
                                  placeholder="Ministerio de Alabanza"
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <Label htmlFor="salary">Salario</Label>
                                <Input
                                  id="salary"
                                  type="number"
                                  step="0.01"
                                  {...memberForm.register("salary", {valueAsNumber: true})}
                                  placeholder="2500.00"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="employmentStatus">Estado Laboral</Label>
                                <Select
                                  value={memberForm.watch("employmentStatus")}
                                  onValueChange={(value) => memberForm.setValue("employmentStatus", value as any)}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar estado"/>
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="active">Activo</SelectItem>
                                    <SelectItem value="inactive">Inactivo</SelectItem>
                                    <SelectItem value="terminated">Terminado</SelectItem>
                                    <SelectItem value="on_leave">En Licencia</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </>
                        )}
                      </TabsContent>

                      <TabsContent value="additional" className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="emergencyContact">Contacto de Emergencia *</Label>
                          <Input
                            id="emergencyContact"
                            {...memberForm.register("emergencyContact")}
                            placeholder="Nombre - Teléfono - Relación"
                            className={memberForm.formState.errors.emergencyContact ? "border-red-500" : ""}
                          />
                          {memberForm.formState.errors.emergencyContact && (
                            <p
                              className="text-sm text-red-500">{memberForm.formState.errors.emergencyContact.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="status">Estado del Miembro</Label>
                          <Select
                            value={memberForm.watch("status")}
                            onValueChange={(value) => memberForm.setValue("status", value as any)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar estado"/>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="activo">Activo</SelectItem>
                              <SelectItem value="inactivo">Inactivo</SelectItem>
                              <SelectItem value="transferido">Transferido</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="col-span-1 space-y-2">
                          <Label htmlFor="roleId">Rol</Label>
                          { /* @ts-ignore */}
                          <Select value={memberForm.watch("roleId")}
                                  onValueChange={(value) => memberForm.setValue("roleId", value)}>
                            <SelectTrigger className={memberForm.formState.errors.roleId ? "border-red-500" : ""}>
                              <SelectValue placeholder="Seleccionar rol"/>
                            </SelectTrigger>
                            <SelectContent>
                              {roles.map((role) => (
                                <SelectItem key={role.id} value={role.id.toString()}>
                                  <div className="flex items-center space-x-2">
                                    <div className="w-3 h-3 rounded-full" style={{backgroundColor: role.color}}/>
                                    <span>{role.name}</span>
                                    {role.isSystemRole ? <Crown className="h-3 w-3"/> : <Settings className="h-3 w-3"/>}
                                  </div>
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          {memberForm.formState.errors.roleId && (
                            <p className="text-sm text-red-500">{memberForm.formState.errors.roleId.message}</p>
                          )}
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="notes">Notas Adicionales</Label>
                          <Textarea
                            id="notes"
                            placeholder="Información adicional sobre el miembro..."
                            rows={4}
                            {...memberForm.register("notes")}
                          />
                        </div>
                      </TabsContent>
                    </Tabs>
                    <DialogFooter className="mt-6">
                      <Button type="submit" disabled={memberForm.formState.isSubmitting}>
                        {memberForm.formState.isSubmitting
                          ? "Guardando..."
                          : selectedMember
                            ? "Actualizar Miembro"
                            : "Registrar Miembro"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        }
        enableSelection={false}
        enableSorting={true}
        emptyMessage="No se encontraron miembros."
      />
    </div>
  )
}
