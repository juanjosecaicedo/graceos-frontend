"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Plus,
  Search,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Edit,
  Trash2,
  Heart,
  Users,
  Briefcase,
  UserCheck,
  Award,
  FileText,
} from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { memberSchema, type MemberFormData, memberTeamSchema, type MemberTeamFormData } from "@/lib/validations"

// Datos simulados de miembros (ahora independientes)
const membersData = [
  {
    id: 1,
    firstName: "Juan",
    lastName: "Pérez",
    documentType: "cedula",
    documentNumber: "12345678",
    email: "juan.perez@iglesia.com",
    phone: "+1 234 567 8900",
    address: "Calle 123, Ciudad",
    birthDate: "1985-05-15",
    gender: "masculino",
    maritalStatus: "casado",
    membershipDate: "2023-01-15",
    baptized: true,
    baptismDate: "2023-02-20",
    spiritualLevel: "mature",
    isEmployee: true,
    employeeId: "EMP001",
    position: "Coordinador de Música",
    department: "Ministerio de Alabanza",
    hireDate: "2023-01-15",
    salary: 2500.0,
    employmentStatus: "active",
    skills: "Guitarra, Canto, Liderazgo",
    availability: "Domingos, Miércoles",
    emergencyContact: "María Pérez - +1 234 567 8901",
    status: "active",
    notes: "Líder comprometido con gran corazón pastoral",
    avatar: "/placeholder.svg?height=40&width=40",
    teams: [
      { teamName: "Alabanza", role: "Líder", joinDate: "2023-01-15", isActive: true },
      { teamName: "Sonido", role: "Miembro", joinDate: "2023-06-01", isActive: true },
    ],
    ministries: [{ name: "Música", role: "Coordinador", startDate: "2023-01-15", isActive: true }],
  },
  {
    id: 2,
    firstName: "María",
    lastName: "García",
    documentType: "cedula",
    documentNumber: "87654321",
    email: "maria.garcia@iglesia.com",
    phone: "+1 234 567 8901",
    address: "Avenida 456, Ciudad",
    birthDate: "1990-08-22",
    gender: "femenino",
    maritalStatus: "soltera",
    membershipDate: "2023-03-20",
    baptized: true,
    baptismDate: "2023-04-15",
    spiritualLevel: "growing",
    isEmployee: false,
    skills: "Organización, Liderazgo, Enseñanza",
    availability: "Sábados, Domingos",
    emergencyContact: "Carlos García - +1 234 567 8902",
    status: "active",
    notes: "Muy dedicada al ministerio infantil",
    avatar: "/placeholder.svg?height=40&width=40",
    teams: [{ teamName: "Ministerio Infantil", role: "Líder", joinDate: "2023-03-20", isActive: true }],
    ministries: [{ name: "Niños", role: "Coordinadora", startDate: "2023-03-20", isActive: true }],
  },
  {
    id: 3,
    firstName: "Carlos",
    lastName: "López",
    documentType: "pasaporte",
    documentNumber: "AB123456",
    email: "carlos.lopez@iglesia.com",
    phone: "+1 234 567 8902",
    address: "Plaza 789, Ciudad",
    birthDate: "1982-12-10",
    gender: "masculino",
    maritalStatus: "casado",
    membershipDate: "2022-11-10",
    baptized: true,
    baptismDate: "2022-12-25",
    spiritualLevel: "mature",
    isEmployee: true,
    employeeId: "EMP002",
    position: "Técnico de Sonido",
    department: "Ministerio Técnico",
    hireDate: "2022-11-10",
    salary: 2000.0,
    employmentStatus: "active",
    skills: "Audio, Tecnología, Mantenimiento",
    availability: "Domingos",
    emergencyContact: "Ana López - +1 234 567 8903",
    status: "active",
    notes: "Experto en sistemas de audio",
    avatar: "/placeholder.svg?height=40&width=40",
    teams: [{ teamName: "Sonido", role: "Líder", joinDate: "2022-11-10", isActive: true }],
    ministries: [{ name: "Técnico", role: "Especialista", startDate: "2022-11-10", isActive: true }],
  },
  {
    id: 4,
    firstName: "Ana",
    lastName: "Rodríguez",
    documentType: "cedula_extranjeria",
    documentNumber: "CE987654",
    email: "ana.rodriguez@iglesia.com",
    phone: "+1 234 567 8903",
    address: "Barrio 321, Ciudad",
    birthDate: "1995-03-18",
    gender: "femenino",
    maritalStatus: "soltera",
    membershipDate: "2024-01-05",
    baptized: false,
    spiritualLevel: "new_believer",
    isEmployee: false,
    skills: "Comunicación, Redes Sociales",
    availability: "Domingos",
    emergencyContact: "Juan Rodríguez - +1 234 567 8904",
    status: "active",
    notes: "Nueva creyente con mucho potencial",
    avatar: "/placeholder.svg?height=40&width=40",
    teams: [],
    ministries: [],
  },
]

// Datos simulados de equipos
const teamsData = [
  { id: 1, name: "Alabanza", category: "ministerio" },
  { id: 2, name: "Sonido", category: "técnico" },
  { id: 3, name: "Ministerio Infantil", category: "ministerio" },
  { id: 4, name: "Voluntariado", category: "servicio" },
  { id: 5, name: "Jóvenes", category: "ministerio" },
]

export default function MembersPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterLevel, setFilterLevel] = useState("all")
  const [filterEmployee, setFilterEmployee] = useState("all")
  const { toast } = useToast()

  // Configurar react-hook-form con Zod para miembros
  const memberForm = useForm<MemberFormData>({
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
      baptismDate: "",
      spiritualLevel: "new_believer",
      isEmployee: false,
      employeeId: "",
      position: "",
      department: "",
      hireDate: "",
      salary: undefined,
      employmentStatus: undefined,
      skills: "",
      availability: "",
      emergencyContact: "",
      status: "active",
      notes: "",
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

  // Función para manejar el envío del formulario de miembros
  const handleMemberSubmit = (data: MemberFormData) => {
    console.log("Member data:", data)
    toast({
      title: selectedMember ? "Miembro actualizado" : "Miembro registrado",
      description: selectedMember
        ? "Los datos del miembro han sido actualizados exitosamente."
        : "El nuevo miembro ha sido registrado exitosamente.",
    })
    setIsDialogOpen(false)
    setSelectedMember(null)
    memberForm.reset()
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
      birthDate: member.birthDate,
      gender: member.gender,
      maritalStatus: member.maritalStatus,
      membershipDate: member.membershipDate,
      baptized: member.baptized,
      baptismDate: member.baptismDate,
      spiritualLevel: member.spiritualLevel,
      isEmployee: member.isEmployee,
      employeeId: member.employeeId,
      position: member.position,
      department: member.department,
      hireDate: member.hireDate,
      salary: member.salary,
      employmentStatus: member.employmentStatus,
      skills: member.skills,
      availability: member.availability,
      emergencyContact: member.emergencyContact,
      status: member.status,
      notes: member.notes,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (memberId: number) => {
    toast({
      title: "Miembro eliminado",
      description: "El miembro ha sido eliminado del sistema.",
      variant: "destructive",
    })
  }

  const filteredMembers = membersData.filter((member) => {
    const fullName = `${member.firstName} ${member.lastName}`.toLowerCase()
    const matchesSearch =
      fullName.includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (member.employeeId && member.employeeId.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (member.documentNumber && member.documentNumber.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesStatus = filterStatus === "all" || member.status === filterStatus
    const matchesLevel = filterLevel === "all" || member.spiritualLevel === filterLevel
    const matchesEmployee =
      filterEmployee === "all" ||
      (filterEmployee === "employee" && member.isEmployee) ||
      (filterEmployee === "member" && !member.isEmployee)
    return matchesSearch && matchesStatus && matchesLevel && matchesEmployee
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
      active: "Activo",
      inactive: "Inactivo",
      transferred: "Transferido",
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

  // Estadísticas calculadas
  const totalMembers = membersData.length
  const baptizedMembers = membersData.filter((m) => m.baptized).length
  const employees = membersData.filter((m) => m.isEmployee).length
  const newBelievers = membersData.filter((m) => m.spiritualLevel === "new_believer").length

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

      {/* Filtros y búsqueda */}
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar miembros..."
              className="pl-8 w-[300px]"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Estado" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="active">Activos</SelectItem>
              <SelectItem value="inactive">Inactivos</SelectItem>
              <SelectItem value="transferred">Transferidos</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterLevel} onValueChange={setFilterLevel}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Nivel espiritual" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los niveles</SelectItem>
              <SelectItem value="new_believer">Nuevo Creyente</SelectItem>
              <SelectItem value="growing">Creciendo</SelectItem>
              <SelectItem value="mature">Maduro</SelectItem>
              <SelectItem value="leader">Líder</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterEmployee} onValueChange={setFilterEmployee}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="employee">Empleados</SelectItem>
              <SelectItem value="member">Solo Miembros</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Award className="mr-2 h-4 w-4" />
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
              <form onSubmit={teamForm.handleSubmit(handleTeamSubmit)}>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="memberId">Miembro</Label>
                    <Select
                      value={teamForm.watch("memberId")?.toString()}
                      onValueChange={(value) => teamForm.setValue("memberId", Number.parseInt(value))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar miembro" />
                      </SelectTrigger>
                      <SelectContent>
                        {membersData.map((member) => (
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
                        <SelectValue placeholder="Seleccionar equipo" />
                      </SelectTrigger>
                      <SelectContent>
                        {teamsData.map((team) => (
                          <SelectItem key={team.id} value={team.id.toString()}>
                            {team.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="role">Rol en el equipo</Label>
                    <Select value={teamForm.watch("role")} onValueChange={(value) => teamForm.setValue("role", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar rol" />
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
                <Plus className="mr-2 h-4 w-4" />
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
                            <SelectValue placeholder="Seleccionar tipo" />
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
                            <SelectValue placeholder="Seleccionar" />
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
                            <SelectValue placeholder="Seleccionar" />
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
                          <p className="text-sm text-red-500">{memberForm.formState.errors.membershipDate.message}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="spiritualLevel">Nivel Espiritual *</Label>
                        <Select
                          value={memberForm.watch("spiritualLevel")}
                          onValueChange={(value) => memberForm.setValue("spiritualLevel", value as any)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar nivel" />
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
                            <Input id="employeeId" {...memberForm.register("employeeId")} placeholder="EMP001" />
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
                              {...memberForm.register("salary", { valueAsNumber: true })}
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
                                <SelectValue placeholder="Seleccionar estado" />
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
                      <Label htmlFor="emergencyContact">Contacto de Emergencia</Label>
                      <Input
                        id="emergencyContact"
                        {...memberForm.register("emergencyContact")}
                        placeholder="Nombre - Teléfono - Relación"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="status">Estado del Miembro</Label>
                      <Select
                        value={memberForm.watch("status")}
                        onValueChange={(value) => memberForm.setValue("status", value as any)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Seleccionar estado" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">Activo</SelectItem>
                          <SelectItem value="inactive">Inactivo</SelectItem>
                          <SelectItem value="transferred">Transferido</SelectItem>
                        </SelectContent>
                      </Select>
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
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Lista de miembros */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Miembros</CardTitle>
          <CardDescription>Todos los miembros registrados en el sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Miembro</TableHead>
                <TableHead>Documento</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Información Ministerial</TableHead>
                <TableHead>Equipos</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Empleo</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMembers.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarImage
                        src={member.avatar || "/placeholder.svg"}
                        alt={`${member.firstName} ${member.lastName}`}
                      />
                      <AvatarFallback>
                        {member.firstName[0]}
                        {member.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">
                        {member.firstName} {member.lastName}
                      </div>
                      <div className="text-sm text-muted-foreground flex items-center">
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
                  </TableCell>
                  <TableCell>
                    {member.documentType && member.documentNumber ? (
                      <div className="space-y-1">
                        <div className="flex items-center text-sm">
                          <FileText className="mr-1 h-3 w-3" />
                          {getDocumentTypeLabel(member.documentType)}
                        </div>
                        <div className="text-sm font-mono text-muted-foreground">{member.documentNumber}</div>
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">Sin documento</span>
                    )}
                  </TableCell>
                  <TableCell>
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
                  </TableCell>
                  <TableCell>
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
                      {member.baptized && member.baptismDate && (
                        <div className="text-xs text-muted-foreground">Bautizado: {member.baptismDate}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      {member.teams && member.teams.length > 0 ? (
                        member.teams.map((team, index) => (
                          <div key={index} className="flex items-center gap-1">
                            <Badge variant={team.isActive ? "default" : "outline"} className="text-xs">
                              {team.teamName}
                            </Badge>
                            <span className="text-xs text-muted-foreground">({team.role})</span>
                          </div>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">Sin equipo</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        member.status === "active" ? "default" : member.status === "inactive" ? "secondary" : "outline"
                      }
                    >
                      {getStatusLabel(member.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {member.isEmployee ? (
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
                      <Badge variant="outline">Solo Miembro</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(member)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(member.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
