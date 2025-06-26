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
import { Plus, Search, Users, Music, Mic, Heart, Baby, Edit, Trash2, Download } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

// Importar validación con Zod
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { teamSchema, type TeamFormData } from "@/lib/validations"

const teamsData = [
  {
    id: 1,
    name: "Alabanza y Adoración",
    description: "Equipo encargado de la música y adoración en los servicios",
    leader: "Carlos Mendoza",
    members: 12,
    category: "Ministerio",
    status: "Activo",
    icon: Music,
    color: "bg-blue-500",
    apkDownloadUrl: "https://example.com/downloads/alabanza-app.apk",
  },
  {
    id: 2,
    name: "Sonido y Técnica",
    description: "Manejo de equipos de sonido y técnica audiovisual",
    leader: "Roberto Silva",
    members: 6,
    category: "Técnico",
    status: "Activo",
    icon: Mic,
    color: "bg-green-500",
    apkDownloadUrl: "https://example.com/downloads/sonido-app.apk",
  },
  {
    id: 3,
    name: "Ministerio Infantil",
    description: "Cuidado y enseñanza de niños durante los servicios",
    leader: "Ana García",
    members: 15,
    category: "Ministerio",
    status: "Activo",
    icon: Baby,
    color: "bg-yellow-500",
    apkDownloadUrl: "",
  },
  {
    id: 4,
    name: "Voluntariado General",
    description: "Apoyo en actividades generales y eventos especiales",
    leader: "María López",
    members: 25,
    category: "Servicio",
    status: "Activo",
    icon: Heart,
    color: "bg-red-500",
    apkDownloadUrl: "https://example.com/downloads/voluntarios-app.apk",
  },
]

const membersData = [
  { id: 1, name: "Juan Pérez", team: "Alabanza y Adoración", role: "Guitarrista", joinDate: "2023-01-15" },
  { id: 2, name: "María García", team: "Ministerio Infantil", role: "Maestra", joinDate: "2023-03-20" },
  { id: 3, name: "Carlos López", team: "Sonido y Técnica", role: "Operador", joinDate: "2022-11-10" },
  { id: 4, name: "Ana Rodríguez", team: "Voluntariado General", role: "Coordinadora", joinDate: "2024-01-05" },
]

export default function TeamsPage() {
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState<any>(null)
  const { toast } = useToast()

  // Configurar react-hook-form con Zod
  const form = useForm<TeamFormData>({
    resolver: zodResolver(teamSchema),
    defaultValues: {
      teamName: "",
      teamDescription: "",
      teamLeader: "",
      teamCategory: "ministerio",
      apkDownloadUrl: "",
    },
  })

  // Función para manejar el envío del formulario
  const handleTeamSubmit = (data: TeamFormData) => {
    console.log("Team data:", data)
    toast({
      title: selectedTeam ? "Equipo actualizado" : "Equipo creado",
      description: selectedTeam
        ? "El equipo ha sido actualizado exitosamente."
        : "El nuevo equipo ha sido creado exitosamente.",
    })
    setIsTeamDialogOpen(false)
    setSelectedTeam(null)
    form.reset()
  }

  const handleEditTeam = (team: any) => {
    setSelectedTeam(team)
    // Llenar el formulario con los datos del equipo
    form.reset({
      teamName: team.name,
      teamDescription: team.description,
      teamLeader: team.leader,
      teamCategory: team.category.toLowerCase(),
      apkDownloadUrl: team.apkDownloadUrl || "",
    })
    setIsTeamDialogOpen(true)
  }

  const handleDownloadAPK = (url: string, teamName: string) => {
    if (url) {
      window.open(url, "_blank")
      toast({
        title: "Descarga iniciada",
        description: `Descargando APK de ${teamName}`,
      })
    } else {
      toast({
        title: "APK no disponible",
        description: "Este equipo no tiene una aplicación disponible para descargar.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Equipos y Ministerios</h1>
          <p className="text-muted-foreground">Gestión de equipos de trabajo y ministerios de la iglesia</p>
        </div>
        <Dialog open={isTeamDialogOpen} onOpenChange={setIsTeamDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setSelectedTeam(null)
                form.reset()
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Equipo
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{selectedTeam ? "Editar Equipo" : "Crear Nuevo Equipo"}</DialogTitle>
              <DialogDescription>
                {selectedTeam ? "Actualiza la información del equipo." : "Crea un nuevo equipo o ministerio."}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(handleTeamSubmit)}>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="teamName">Nombre del equipo</Label>
                  <Input
                    id="teamName"
                    placeholder="Nombre del equipo"
                    {...form.register("teamName")}
                    className={form.formState.errors.teamName ? "border-red-500" : ""}
                  />
                  {form.formState.errors.teamName && (
                    <p className="text-sm text-red-500">{form.formState.errors.teamName.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="teamDescription">Descripción</Label>
                  <Textarea
                    id="teamDescription"
                    placeholder="Descripción del equipo..."
                    rows={3}
                    {...form.register("teamDescription")}
                  />
                  {form.formState.errors.teamDescription && (
                    <p className="text-sm text-red-500">{form.formState.errors.teamDescription.message}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="teamLeader">Líder del equipo</Label>
                    <Input
                      id="teamLeader"
                      placeholder="Nombre del líder"
                      {...form.register("teamLeader")}
                      className={form.formState.errors.teamLeader ? "border-red-500" : ""}
                    />
                    {form.formState.errors.teamLeader && (
                      <p className="text-sm text-red-500">{form.formState.errors.teamLeader.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="teamCategory">Categoría</Label>
                    <Select
                      value={form.watch("teamCategory")}
                      onValueChange={(value) => form.setValue("teamCategory", value as any)}
                    >
                      <SelectTrigger className={form.formState.errors.teamCategory ? "border-red-500" : ""}>
                        <SelectValue placeholder="Seleccionar categoría" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="ministerio">Ministerio</SelectItem>
                        <SelectItem value="técnico">Técnico</SelectItem>
                        <SelectItem value="servicio">Servicio</SelectItem>
                        <SelectItem value="administrativo">Administrativo</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.teamCategory && (
                      <p className="text-sm text-red-500">{form.formState.errors.teamCategory.message}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="apkDownloadUrl">URL de descarga APK (opcional)</Label>
                  <Input
                    id="apkDownloadUrl"
                    placeholder="https://example.com/app.apk"
                    {...form.register("apkDownloadUrl")}
                    className={form.formState.errors.apkDownloadUrl ? "border-red-500" : ""}
                  />
                  {form.formState.errors.apkDownloadUrl && (
                    <p className="text-sm text-red-500">{form.formState.errors.apkDownloadUrl.message}</p>
                  )}
                  <p className="text-xs text-muted-foreground">
                    Proporciona un enlace directo para descargar la aplicación móvil del equipo
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Guardando..." : selectedTeam ? "Actualizar Equipo" : "Crear Equipo"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Equipos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">+2 nuevos este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Miembros Activos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">58</div>
            <p className="text-xs text-muted-foreground">En todos los equipos</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Líderes</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">Uno por equipo</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Apps Disponibles</CardTitle>
            <Download className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Aplicaciones móviles</p>
          </CardContent>
        </Card>
      </div>

      {/* Lista de equipos */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {teamsData.map((team) => {
          const IconComponent = team.icon
          return (
            <Card key={team.id} className="relative">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${team.color} text-white`}>
                      <IconComponent className="h-5 w-5" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{team.name}</CardTitle>
                      <Badge variant="secondary">{team.category}</Badge>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    {team.apkDownloadUrl && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDownloadAPK(team.apkDownloadUrl, team.name)}
                        title="Descargar APK"
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => handleEditTeam(team)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{team.description}</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Líder:</span>
                    <span className="font-medium">{team.leader}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Miembros:</span>
                    <span className="font-medium">{team.members}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Estado:</span>
                    <Badge variant={team.status === "Activo" ? "default" : "secondary"}>{team.status}</Badge>
                  </div>
                  {team.apkDownloadUrl && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">App móvil:</span>
                      <div className="flex items-center space-x-1">
                        <Badge variant="outline" className="text-xs">
                          <Download className="h-3 w-3 mr-1" />
                          Disponible
                        </Badge>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Miembros de equipos */}
      <Card>
        <CardHeader>
          <CardTitle>Miembros por Equipo</CardTitle>
          <CardDescription>Lista de todos los miembros asignados a equipos</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar miembros..." className="pl-8" />
            </div>
            <Select>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filtrar por equipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos los equipos</SelectItem>
                <SelectItem value="alabanza">Alabanza y Adoración</SelectItem>
                <SelectItem value="sonido">Sonido y Técnica</SelectItem>
                <SelectItem value="infantil">Ministerio Infantil</SelectItem>
                <SelectItem value="voluntariado">Voluntariado General</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Miembro</TableHead>
                <TableHead>Equipo</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Fecha de Ingreso</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {membersData.map((member) => (
                <TableRow key={member.id}>
                  <TableCell className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarImage src="/placeholder.svg" alt={member.name} />
                      <AvatarFallback>
                        {member.name
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{member.name}</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{member.team}</Badge>
                  </TableCell>
                  <TableCell>{member.role}</TableCell>
                  <TableCell>{member.joinDate}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end space-x-2">
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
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
