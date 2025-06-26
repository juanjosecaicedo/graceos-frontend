"use client"

export const dynamic = "force-dynamic"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { toast } from "sonner"
import {
  UserCog,
  Plus,
  Search,
  MoreHorizontal,
  Edit,
  Trash2,
  Eye,
  Phone,
  Mail,
  Calendar,
  Award,
  Heart,
} from "lucide-react"
import type { ChurchResponsibleFormData } from "@/lib/validations"

// Datos de ejemplo para responsables
const mockResponsibles = [
  {
    id: 1,
    firstName: "Juan",
    lastName: "Pérez",
    email: "juan.perez@iglesia.com",
    phone: "+1234567890",
    address: "Calle Principal 123, Ciudad Central",
    birthDate: "1975-03-15",
    gender: "masculino",
    maritalStatus: "casado",
    position: "pastor",
    ordainedDate: "2005-06-20",
    experience: "20 años en ministerio pastoral",
    education: "Licenciatura en Teología, Seminario Central",
    skills: "Predicación, consejería, liderazgo",
    emergencyContact: "María Pérez - Esposa - +1234567891",
    status: "activo",
    notes: "Pastor principal con amplia experiencia",
    assignedChurches: ["Iglesia Central Norte"],
    createdAt: "2024-01-15",
  },
  {
    id: 2,
    firstName: "María",
    lastName: "González",
    email: "maria.gonzalez@iglesia.com",
    phone: "+1234567892",
    address: "Av. Secundaria 456, Ciudad Central",
    birthDate: "1982-08-22",
    gender: "femenino",
    maritalStatus: "soltera",
    position: "lider",
    ordainedDate: null,
    experience: "8 años en liderazgo juvenil",
    education: "Bachiller, Cursos de liderazgo cristiano",
    skills: "Trabajo con jóvenes, organización de eventos",
    emergencyContact: "Carlos González - Hermano - +1234567893",
    status: "activo",
    notes: "Líder juvenil muy comprometida",
    assignedChurches: ["Iglesia Central Norte"],
    createdAt: "2024-01-20",
  },
  {
    id: 3,
    firstName: "Carlos",
    lastName: "Rodríguez",
    email: "carlos.rodriguez@iglesia.com",
    phone: "+1234567894",
    address: "Barrio Sur, Calle 45 #12-34",
    birthDate: "1978-11-10",
    gender: "masculino",
    maritalStatus: "casado",
    position: "lider",
    ordainedDate: "2015-09-12",
    experience: "12 años en ministerio familiar",
    education: "Técnico en Administración, Diplomado en Consejería",
    skills: "Consejería familiar, administración",
    emergencyContact: "Ana Rodríguez - Esposa - +1234567895",
    status: "activo",
    notes: "Especialista en ministerio familiar",
    assignedChurches: ["Célula Familiar Sur"],
    createdAt: "2024-01-25",
  },
  {
    id: 4,
    firstName: "Ana",
    lastName: "López",
    email: "ana.lopez@iglesia.com",
    phone: "+1234567896",
    address: "Valle Verde, Carrera 20 #30-45",
    birthDate: "1980-05-18",
    gender: "femenino",
    maritalStatus: "casada",
    position: "pastor",
    ordainedDate: "2010-04-25",
    experience: "15 años en ministerio pastoral",
    education: "Maestría en Teología Pastoral",
    skills: "Predicación, enseñanza, evangelismo",
    emergencyContact: "Roberto López - Esposo - +1234567897",
    status: "activo",
    notes: "Pastora con enfoque evangelístico",
    assignedChurches: ["Iglesia Valle Verde"],
    createdAt: "2024-02-01",
  },
  {
    id: 5,
    firstName: "Pedro",
    lastName: "Martín",
    email: "pedro.martin@iglesia.com",
    phone: "+1234567898",
    address: "Valle Verde, Sector Residencial",
    birthDate: "1985-12-03",
    gender: "masculino",
    maritalStatus: "soltero",
    position: "asistente",
    ordainedDate: "2018-11-15",
    experience: "6 años como diácono",
    education: "Licenciatura en Administración",
    education: "Administración, música, tecnología",
    emergencyContact: "Carmen Martín - Madre - +1234567899",
    status: "activo",
    notes: "Diácono con habilidades técnicas",
    assignedChurches: ["Iglesia Valle Verde"],
    createdAt: "2024-02-05",
  },
  {
    id: 6,
    firstName: "David",
    lastName: "Kim",
    email: "david.kim@iglesia.com",
    phone: "+1234567800",
    address: "Campus Universitario, Residencias",
    birthDate: "1995-07-14",
    gender: "masculino",
    maritalStatus: "soltero",
    position: "coordinador",
    ordainedDate: null,
    experience: "3 años en ministerio universitario",
    education: "Estudiante de Ingeniería, Líder estudiantil",
    skills: "Ministerio juvenil, tecnología, redes sociales",
    emergencyContact: "Pastor Juan Pérez - +1234567890",
    status: "activo",
    notes: "Líder juvenil universitario",
    assignedChurches: ["Célula Universitaria"],
    createdAt: "2024-02-10",
  },
  {
    id: 7,
    firstName: "Miguel",
    lastName: "Torres",
    email: "miguel.torres@iglesia.com",
    phone: "+1234567801",
    address: "Monte Sión, Zona Rural",
    birthDate: "1955-01-28",
    gender: "masculino",
    maritalStatus: "viudo",
    position: "pastor",
    ordainedDate: "1985-03-10",
    experience: "40 años en ministerio pastoral",
    education: "Seminario Bíblico, múltiples especializaciones",
    skills: "Predicación, consejería, formación de líderes",
    emergencyContact: "Juan Pérez - Pastor Principal - +1234567890",
    status: "licencia",
    notes: "Pastor retirado por motivos de salud",
    assignedChurches: ["Iglesia Monte Sión"],
    createdAt: "2024-02-15",
  },
]

export default function ChurchResponsiblesPage() {
  const [responsibles, setResponsibles] = useState(mockResponsibles)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterPosition, setFilterPosition] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingResponsible, setEditingResponsible] = useState<any>(null)
  const [formData, setFormData] = useState<Partial<ChurchResponsibleFormData>>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    address: "",
    birthDate: "",
    gender: "masculino",
    maritalStatus: "soltero",
    position: "lider",
    ordainedDate: "",
    experience: "",
    education: "",
    skills: "",
    emergencyContact: "",
    status: "activo",
    notes: "",
  })

  // Filtrar responsables
  const filteredResponsibles = responsibles.filter((responsible) => {
    const matchesSearch =
      responsible.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      responsible.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      responsible.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      responsible.assignedChurches.some((church) => church.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesPosition = filterPosition === "all" || responsible.position === filterPosition
    const matchesStatus = filterStatus === "all" || responsible.status === filterStatus
    return matchesSearch && matchesPosition && matchesStatus
  })

  // Abrir diálogo para crear/editar
  const openDialog = (responsible?: any) => {
    if (responsible) {
      setEditingResponsible(responsible)
      setFormData({
        firstName: responsible.firstName,
        lastName: responsible.lastName,
        email: responsible.email,
        phone: responsible.phone,
        address: responsible.address,
        birthDate: responsible.birthDate,
        gender: responsible.gender,
        maritalStatus: responsible.maritalStatus,
        position: responsible.position,
        ordainedDate: responsible.ordainedDate || "",
        experience: responsible.experience,
        education: responsible.education,
        skills: responsible.skills,
        emergencyContact: responsible.emergencyContact,
        status: responsible.status,
        notes: responsible.notes,
      })
    } else {
      setEditingResponsible(null)
      setFormData({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        address: "",
        birthDate: "",
        gender: "masculino",
        maritalStatus: "soltero",
        position: "lider",
        ordainedDate: "",
        experience: "",
        education: "",
        skills: "",
        emergencyContact: "",
        status: "activo",
        notes: "",
      })
    }
    setIsDialogOpen(true)
  }

  // Guardar responsable
  const saveResponsible = () => {
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      toast.error("Por favor completa los campos requeridos")
      return
    }

    if (editingResponsible) {
      // Actualizar responsable existente
      setResponsibles(
        responsibles.map((responsible) =>
          responsible.id === editingResponsible.id
            ? {
                ...responsible,
                ...formData,
                assignedChurches: responsible.assignedChurches, // Mantener iglesias asignadas
              }
            : responsible,
        ),
      )
      toast.success("Responsable actualizado exitosamente")
    } else {
      // Crear nuevo responsable
      const newResponsible = {
        id: Date.now(),
        ...formData,
        assignedChurches: [],
        createdAt: new Date().toISOString().split("T")[0],
      }
      setResponsibles([newResponsible, ...responsibles])
      toast.success("Responsable creado exitosamente")
    }

    setIsDialogOpen(false)
  }

  // Eliminar responsable
  const deleteResponsible = (id: number) => {
    setResponsibles(responsibles.filter((responsible) => responsible.id !== id))
    toast.success("Responsable eliminado")
  }

  // Obtener color del badge según el estado
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "activo":
        return "default"
      case "inactivo":
        return "destructive"
      case "licencia":
        return "secondary"
      default:
        return "outline"
    }
  }

  // Obtener color del badge según la posición
  const getPositionBadgeVariant = (position: string) => {
    switch (position) {
      case "pastor":
        return "default"
      case "lider":
        return "secondary"
      case "asistente":
        return "outline"
      case "coordinador":
        return "outline"
      default:
        return "outline"
    }
  }

  // Calcular edad
  const calculateAge = (birthDate: string) => {
    const today = new Date()
    const birth = new Date(birthDate)
    let age = today.getFullYear() - birth.getFullYear()
    const monthDiff = today.getMonth() - birth.getMonth()
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--
    }
    return age
  }

  return (
    <main className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Responsables de Iglesia</h1>
          <p className="text-muted-foreground">Gestión de pastores y líderes responsables de cada iglesia.</p>
        </div>
        <Button onClick={() => openDialog()}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo responsable
        </Button>
      </header>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Responsables</CardTitle>
            <UserCog className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{responsibles.length}</div>
            <p className="text-xs text-muted-foreground">
              {responsibles.filter((r) => r.status === "activo").length} activos
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pastores</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{responsibles.filter((r) => r.position === "pastor").length}</div>
            <p className="text-xs text-muted-foreground">Liderazgo pastoral</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Líderes</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{responsibles.filter((r) => r.position === "lider").length}</div>
            <p className="text-xs text-muted-foreground">Liderazgo local</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Licencia</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{responsibles.filter((r) => r.status === "licencia").length}</div>
            <p className="text-xs text-muted-foreground">Necesitan atención</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros y Búsqueda */}
      <Card>
        <CardHeader>
          <CardTitle>Lista de Responsables</CardTitle>
          <CardDescription>Administra todos los responsables de iglesias y células</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4 mb-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nombre, email o iglesia asignada..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <Select value={filterPosition} onValueChange={setFilterPosition}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Posición" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas las posiciones</SelectItem>
                <SelectItem value="pastor">Pastor</SelectItem>
                <SelectItem value="lider">Líder</SelectItem>
                <SelectItem value="asistente">Asistente</SelectItem>
                <SelectItem value="coordinador">Coordinador</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Estado" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los estados</SelectItem>
                <SelectItem value="activo">Activo</SelectItem>
                <SelectItem value="inactivo">Inactivo</SelectItem>
                <SelectItem value="licencia">En Licencia</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tabla de Responsables */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Responsable</TableHead>
                  <TableHead>Posición</TableHead>
                  <TableHead>Contacto</TableHead>
                  <TableHead>Iglesias Asignadas</TableHead>
                  <TableHead>Experiencia</TableHead>
                  <TableHead>Estado</TableHead>
                  <TableHead className="text-right">Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredResponsibles.map((responsible) => (
                  <TableRow key={responsible.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={`/placeholder.svg`} />
                          <AvatarFallback>
                            {responsible.firstName[0]}
                            {responsible.lastName[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-semibold">
                            {responsible.firstName} {responsible.lastName}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {calculateAge(responsible.birthDate)} años • {responsible.maritalStatus}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getPositionBadgeVariant(responsible.position)}>
                        {responsible.position === "pastor"
                          ? "Pastor"
                          : responsible.position === "lider"
                            ? "Líder"
                            : responsible.position === "asistente"
                              ? "Asistente"
                              : "Coordinador"}
                      </Badge>
                      {responsible.ordainedDate && (
                        <div className="text-xs text-muted-foreground mt-1">
                          Ordenado: {new Date(responsible.ordainedDate).getFullYear()}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-sm">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          <span className="truncate max-w-[150px]">{responsible.email}</span>
                        </div>
                        <div className="flex items-center gap-1 text-sm">
                          <Phone className="h-3 w-3 text-muted-foreground" />
                          <span>{responsible.phone}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {responsible.assignedChurches.map((church, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {church}
                          </Badge>
                        ))}
                        {responsible.assignedChurches.length === 0 && (
                          <span className="text-sm text-muted-foreground">Sin asignación</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div className="font-medium">{responsible.experience?.split(" ")[0] || "N/A"}</div>
                        <div className="text-xs text-muted-foreground truncate max-w-[120px]">
                          {responsible.skills?.split(",")[0] || ""}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(responsible.status)}>
                        {responsible.status === "activo"
                          ? "Activo"
                          : responsible.status === "inactivo"
                            ? "Inactivo"
                            : "En Licencia"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>
                              Acciones para {responsible.firstName} {responsible.lastName}
                            </DialogTitle>
                          </DialogHeader>
                          <div className="grid gap-2">
                            <Button variant="outline" onClick={() => openDialog(responsible)}>
                              <Edit className="mr-2 h-4 w-4" />
                              Editar
                            </Button>
                            <Button variant="outline">
                              <Eye className="mr-2 h-4 w-4" />
                              Ver Perfil Completo
                            </Button>
                            <Button variant="outline">
                              <Phone className="mr-2 h-4 w-4" />
                              Contactar
                            </Button>
                            <Button variant="destructive" onClick={() => deleteResponsible(responsible.id)}>
                              <Trash2 className="mr-2 h-4 w-4" />
                              Eliminar
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredResponsibles.length === 0 && (
            <div className="text-center py-8">
              <UserCog className="h-16 w-16 mx-auto mb-4 opacity-50" />
              <h3 className="text-lg font-medium mb-2">No se encontraron responsables</h3>
              <p className="text-muted-foreground mb-4">
                {searchTerm || filterPosition !== "all" || filterStatus !== "all"
                  ? "Intenta ajustar los filtros de búsqueda"
                  : "Crea tu primer responsable"}
              </p>
              {!searchTerm && filterPosition === "all" && filterStatus === "all" && (
                <Button onClick={() => openDialog()}>
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Responsable
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Diálogo para Crear/Editar Responsable */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingResponsible ? "Editar" : "Nuevo"} Responsable</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            {/* Información Personal */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Información Personal</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Nombre *</Label>
                  <Input
                    id="firstName"
                    placeholder="Nombre"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Apellido *</Label>
                  <Input
                    id="lastName"
                    placeholder="Apellido"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="correo@iglesia.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono *</Label>
                  <Input
                    id="phone"
                    placeholder="+1234567890"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="address">Dirección *</Label>
                <Input
                  id="address"
                  placeholder="Dirección completa"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="birthDate">Fecha de Nacimiento *</Label>
                  <Input
                    id="birthDate"
                    type="date"
                    value={formData.birthDate}
                    onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Género *</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value: any) => setFormData({ ...formData, gender: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="masculino">Masculino</SelectItem>
                      <SelectItem value="femenino">Femenino</SelectItem>
                      <SelectItem value="otro">Otro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maritalStatus">Estado Civil *</Label>
                  <Select
                    value={formData.maritalStatus}
                    onValueChange={(value: any) => setFormData({ ...formData, maritalStatus: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="soltero">Soltero/a</SelectItem>
                      <SelectItem value="casado">Casado/a</SelectItem>
                      <SelectItem value="divorciado">Divorciado/a</SelectItem>
                      <SelectItem value="viudo">Viudo/a</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Información Ministerial */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Información Ministerial</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="position">Posición *</Label>
                  <Select
                    value={formData.position}
                    onValueChange={(value: any) => setFormData({ ...formData, position: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pastor">Pastor</SelectItem>
                      <SelectItem value="lider">Líder</SelectItem>
                      <SelectItem value="asistente">Asistente</SelectItem>
                      <SelectItem value="coordinador">Coordinador</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ordainedDate">Fecha de Ordenación</Label>
                  <Input
                    id="ordainedDate"
                    type="date"
                    value={formData.ordainedDate}
                    onChange={(e) => setFormData({ ...formData, ordainedDate: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="experience">Experiencia</Label>
                <Textarea
                  id="experience"
                  placeholder="Describe la experiencia ministerial..."
                  value={formData.experience}
                  onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="education">Educación</Label>
                <Textarea
                  id="education"
                  placeholder="Formación académica y teológica..."
                  value={formData.education}
                  onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="skills">Habilidades y Dones</Label>
                <Textarea
                  id="skills"
                  placeholder="Habilidades ministeriales, dones espirituales..."
                  value={formData.skills}
                  onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
                />
              </div>
            </div>

            {/* Información Adicional */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Información Adicional</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="emergencyContact">Contacto de Emergencia *</Label>
                  <Input
                    id="emergencyContact"
                    placeholder="Nombre - Relación - Teléfono"
                    value={formData.emergencyContact}
                    onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Estado *</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value: any) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="activo">Activo</SelectItem>
                      <SelectItem value="inactivo">Inactivo</SelectItem>
                      <SelectItem value="licencia">En Licencia</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notas</Label>
                <Textarea
                  id="notes"
                  placeholder="Notas adicionales..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={saveResponsible}>{editingResponsible ? "Actualizar" : "Crear"}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  )
}
