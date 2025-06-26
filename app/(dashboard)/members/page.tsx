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
import { Plus, Search, Mail, Phone, MapPin, Calendar, Edit, Trash2, Heart, Users } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

// Importar validación con Zod
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { memberSchema, type MemberFormData } from "@/lib/validations"

// Datos simulados de usuarios (normalmente vendrían de una API)
const usersData = [
  { id: "1", firstName: "Juan", lastName: "Pérez", email: "juan@iglesia.com" },
  { id: "2", firstName: "María", lastName: "García", email: "maria@iglesia.com" },
  { id: "3", firstName: "Carlos", lastName: "López", email: "carlos@iglesia.com" },
  { id: "4", firstName: "Ana", lastName: "Rodríguez", email: "ana@iglesia.com" },
]

const membersData = [
  {
    id: 1,
    userId: "1",
    user: {
      firstName: "Juan",
      lastName: "Pérez",
      email: "juan@iglesia.com",
      phone: "+1 234 567 8900",
      address: "Calle 123, Ciudad",
    },
    team: "alabanza",
    ministry: "Música",
    baptized: "true",
    membershipDate: "2023-01-15",
    spiritualLevel: "mature",
    skills: "Guitarra, Canto",
    availability: "Domingos, Miércoles",
    emergencyContact: "María Pérez - +1 234 567 8901",
    avatar: "/placeholder.svg?height=40&width=40",
  },
  {
    id: 2,
    userId: "2",
    user: {
      firstName: "María",
      lastName: "García",
      email: "maria@iglesia.com",
      phone: "+1 234 567 8901",
      address: "Avenida 456, Ciudad",
    },
    team: "voluntariado",
    ministry: "Servicio",
    baptized: "true",
    membershipDate: "2023-03-20",
    spiritualLevel: "growing",
    skills: "Organización, Liderazgo",
    availability: "Sábados, Domingos",
    emergencyContact: "Carlos García - +1 234 567 8902",
    avatar: "/placeholder.svg?height=40&width=40",
  },
  {
    id: 3,
    userId: "3",
    user: {
      firstName: "Carlos",
      lastName: "López",
      email: "carlos@iglesia.com",
      phone: "+1 234 567 8902",
      address: "Plaza 789, Ciudad",
    },
    team: "sonido",
    ministry: "Técnico",
    baptized: "true",
    membershipDate: "2022-11-10",
    spiritualLevel: "mature",
    skills: "Audio, Tecnología",
    availability: "Domingos",
    emergencyContact: "Ana López - +1 234 567 8903",
    avatar: "/placeholder.svg?height=40&width=40",
  },
  {
    id: 4,
    userId: "4",
    user: {
      firstName: "Ana",
      lastName: "Rodríguez",
      email: "ana@iglesia.com",
      phone: "+1 234 567 8903",
      address: "Barrio 321, Ciudad",
    },
    team: "none",
    ministry: "",
    baptized: "false",
    membershipDate: "2024-01-05",
    spiritualLevel: "new_believer",
    skills: "",
    availability: "Domingos",
    emergencyContact: "Juan Rodríguez - +1 234 567 8904",
    avatar: "/placeholder.svg?height=40&width=40",
  },
]

export default function MembersPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterTeam, setFilterTeam] = useState("all")
  const [filterLevel, setFilterLevel] = useState("all")
  const { toast } = useToast()

  // Configurar react-hook-form con Zod
  const form = useForm<MemberFormData>({
    resolver: zodResolver(memberSchema),
    defaultValues: {
      userId: "",
      team: "none",
      ministry: "",
      baptized: "false",
      membershipDate: new Date().toISOString().split("T")[0],
      spiritualLevel: "new_believer",
      skills: "",
      availability: "",
      emergencyContact: "",
      notes: "",
    },
  })

  // Función para manejar el envío del formulario
  const handleSubmit = (data: MemberFormData) => {
    console.log("Member data:", data)
    toast({
      title: selectedMember ? "Miembro actualizado" : "Miembro registrado",
      description: selectedMember
        ? "Los datos del miembro han sido actualizados exitosamente."
        : "El nuevo miembro ha sido registrado exitosamente.",
    })
    setIsDialogOpen(false)
    setSelectedMember(null)
    form.reset()
  }

  const handleEdit = (member: any) => {
    setSelectedMember(member)
    form.reset({
      userId: member.userId,
      team: member.team,
      ministry: member.ministry,
      baptized: member.baptized,
      membershipDate: member.membershipDate,
      spiritualLevel: member.spiritualLevel,
      skills: member.skills,
      availability: member.availability,
      emergencyContact: member.emergencyContact,
      notes: "",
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
    const fullName = `${member.user.firstName} ${member.user.lastName}`.toLowerCase()
    const matchesSearch =
      fullName.includes(searchTerm.toLowerCase()) || member.user.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesTeam = filterTeam === "all" || member.team === filterTeam
    const matchesLevel = filterLevel === "all" || member.spiritualLevel === filterLevel
    return matchesSearch && matchesTeam && matchesLevel
  })

  const getTeamLabel = (team: string) => {
    const teams: Record<string, string> = {
      none: "Sin asignar",
      alabanza: "Alabanza",
      sonido: "Sonido",
      voluntariado: "Voluntariado",
      niños: "Ministerio Infantil",
      jóvenes: "Ministerio Juvenil",
    }
    return teams[team] || team
  }

  const getLevelLabel = (level: string) => {
    const levels: Record<string, string> = {
      new_believer: "Nuevo Creyente",
      growing: "Creciendo",
      mature: "Maduro",
      leader: "Líder",
    }
    return levels[level] || level
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Miembros</h1>
          <p className="text-muted-foreground">Gestión de miembros de la iglesia y su información ministerial</p>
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
            <div className="text-2xl font-bold">4</div>
            <p className="text-xs text-muted-foreground">Miembros activos</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bautizados</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">75% del total</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Equipos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Sirviendo activamente</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Nuevos Creyentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1</div>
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
          <Select value={filterTeam} onValueChange={setFilterTeam}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por equipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los equipos</SelectItem>
              <SelectItem value="none">Sin asignar</SelectItem>
              <SelectItem value="alabanza">Alabanza</SelectItem>
              <SelectItem value="sonido">Sonido</SelectItem>
              <SelectItem value="voluntariado">Voluntariado</SelectItem>
              <SelectItem value="niños">Ministerio Infantil</SelectItem>
              <SelectItem value="jóvenes">Ministerio Juvenil</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterLevel} onValueChange={setFilterLevel}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por nivel" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos los niveles</SelectItem>
              <SelectItem value="new_believer">Nuevo Creyente</SelectItem>
              <SelectItem value="growing">Creciendo</SelectItem>
              <SelectItem value="mature">Maduro</SelectItem>
              <SelectItem value="leader">Líder</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setSelectedMember(null)
                form.reset()
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Miembro
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{selectedMember ? "Editar Miembro" : "Registrar Nuevo Miembro"}</DialogTitle>
              <DialogDescription>
                {selectedMember
                  ? "Actualiza la información ministerial del miembro seleccionado."
                  : "Registra un usuario existente como miembro de la iglesia."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(handleSubmit)}>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="userId">Usuario</Label>
                  <Select value={form.watch("userId")} onValueChange={(value) => form.setValue("userId", value)}>
                    <SelectTrigger className={form.formState.errors.userId ? "border-red-500" : ""}>
                      <SelectValue placeholder="Seleccionar usuario" />
                    </SelectTrigger>
                    <SelectContent>
                      {usersData.map((user) => (
                        <SelectItem key={user.id} value={user.id}>
                          {user.firstName} {user.lastName} - {user.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.userId && (
                    <p className="text-sm text-red-500">{form.formState.errors.userId.message}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="team">Equipo/Ministerio</Label>
                    <Select value={form.watch("team")} onValueChange={(value) => form.setValue("team", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar equipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">Sin asignar</SelectItem>
                        <SelectItem value="alabanza">Alabanza</SelectItem>
                        <SelectItem value="sonido">Sonido</SelectItem>
                        <SelectItem value="voluntariado">Voluntariado</SelectItem>
                        <SelectItem value="niños">Ministerio Infantil</SelectItem>
                        <SelectItem value="jóvenes">Ministerio Juvenil</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ministry">Ministerio específico</Label>
                    <Input id="ministry" placeholder="Ej: Música, Servicio, Técnico" {...form.register("ministry")} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="baptized">¿Está bautizado?</Label>
                    <Select
                      value={form.watch("baptized")}
                      onValueChange={(value) => form.setValue("baptized", value as any)}
                    >
                      <SelectTrigger className={form.formState.errors.baptized ? "border-red-500" : ""}>
                        <SelectValue placeholder="Seleccionar estado" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="false">No</SelectItem>
                        <SelectItem value="true">Sí</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.baptized && (
                      <p className="text-sm text-red-500">{form.formState.errors.baptized.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="spiritualLevel">Nivel espiritual</Label>
                    <Select
                      value={form.watch("spiritualLevel")}
                      onValueChange={(value) => form.setValue("spiritualLevel", value as any)}
                    >
                      <SelectTrigger className={form.formState.errors.spiritualLevel ? "border-red-500" : ""}>
                        <SelectValue placeholder="Seleccionar nivel" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="new_believer">Nuevo Creyente</SelectItem>
                        <SelectItem value="growing">Creciendo</SelectItem>
                        <SelectItem value="mature">Maduro</SelectItem>
                        <SelectItem value="leader">Líder</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.spiritualLevel && (
                      <p className="text-sm text-red-500">{form.formState.errors.spiritualLevel.message}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="membershipDate">Fecha de membresía</Label>
                  <Input
                    id="membershipDate"
                    type="date"
                    {...form.register("membershipDate")}
                    className={form.formState.errors.membershipDate ? "border-red-500" : ""}
                  />
                  {form.formState.errors.membershipDate && (
                    <p className="text-sm text-red-500">{form.formState.errors.membershipDate.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="skills">Habilidades y talentos</Label>
                  <Input id="skills" placeholder="Ej: Guitarra, Canto, Organización" {...form.register("skills")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="availability">Disponibilidad</Label>
                  <Input
                    id="availability"
                    placeholder="Ej: Domingos, Miércoles por la noche"
                    {...form.register("availability")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergencyContact">Contacto de emergencia</Label>
                  <Input id="emergencyContact" placeholder="Nombre - Teléfono" {...form.register("emergencyContact")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="notes">Notas adicionales</Label>
                  <Textarea
                    id="notes"
                    placeholder="Información adicional sobre el miembro..."
                    rows={3}
                    {...form.register("notes")}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting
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
                <TableHead>Contacto</TableHead>
                <TableHead>Equipo</TableHead>
                <TableHead>Nivel Espiritual</TableHead>
                <TableHead>Bautizado</TableHead>
                <TableHead>Fecha Membresía</TableHead>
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
                        alt={`${member.user.firstName} ${member.user.lastName}`}
                      />
                      <AvatarFallback>
                        {member.user.firstName[0]}
                        {member.user.lastName[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="font-medium">
                        {member.user.firstName} {member.user.lastName}
                      </div>
                      <div className="text-sm text-muted-foreground flex items-center">
                        <MapPin className="mr-1 h-3 w-3" />
                        {member.user.address}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center text-sm">
                        <Mail className="mr-1 h-3 w-3" />
                        {member.user.email}
                      </div>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Phone className="mr-1 h-3 w-3" />
                        {member.user.phone}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <Badge variant={member.team !== "none" ? "default" : "outline"}>
                        {getTeamLabel(member.team)}
                      </Badge>
                      {member.ministry && <div className="text-sm text-muted-foreground">{member.ministry}</div>}
                    </div>
                  </TableCell>
                  <TableCell>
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
                  </TableCell>
                  <TableCell>
                    <Badge variant={member.baptized === "true" ? "default" : "outline"}>
                      {member.baptized === "true" ? "Sí" : "No"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-sm">
                      <Calendar className="mr-1 h-3 w-3" />
                      {member.membershipDate}
                    </div>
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
