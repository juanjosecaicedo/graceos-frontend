"use client"

import {useState, useEffect} from "react"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {Badge} from "@/components/ui/badge"
import {Avatar, AvatarFallback, AvatarImage} from "@/components/ui/avatar"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table"
import {Textarea} from "@/components/ui/textarea"
import {Plus, Search, Users, Music, Mic, Heart, Baby, Edit, Trash2, Download} from "lucide-react"
import {useToast} from "@/hooks/use-toast"

// Importar validación con Zod
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {teamSchema, type TeamFormData} from "@/lib/validations"
import {apiClient} from "@/lib/api-client"


const membersData = [
  {id: 1, name: "Juan Pérez", team: "Alabanza y Adoración", role: "Guitarrista", joinDate: "2023-01-15"},
  {id: 2, name: "María García", team: "Ministerio Infantil", role: "Maestra", joinDate: "2023-03-20"},
  {id: 3, name: "Carlos López", team: "Sonido y Técnica", role: "Operador", joinDate: "2022-11-10"},
  {id: 4, name: "Ana Rodríguez", team: "Voluntariado General", role: "Coordinadora", joinDate: "2024-01-05"},
]

export default function TeamsPage() {
  const [isTeamDialogOpen, setIsTeamDialogOpen] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState<any>(null)
  const [teams, setTeams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const {toast} = useToast()

  // Configurar react-hook-form con Zod
  const form = useForm({
    resolver: zodResolver(teamSchema),
    defaultValues: {
      name: "",
      color: "",
      apkDownloadUrl: "",
    },
  })

  // Load teams data on component mount
  useEffect(() => {
    loadTeams()
  }, [])

  const loadTeams = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.teams.getAll({page: 1, perPage: 100})
      if (response.data) {
        // Handle both possible response structures
        const teamsData = response.data.data || response.data || []
        setTeams(Array.isArray(teamsData) ? teamsData : [])
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al cargar los equipos')
      toast({
        title: "Error",
        description: "No se pudieron cargar los equipos",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Función para manejar el envío del formulario
  const handleTeamSubmit = async (data: TeamFormData) => {
    try {
      if (selectedTeam) {
        // Update existing team
        await apiClient.teams.update(selectedTeam.id, data)
        toast({
          title: "Equipo actualizado",
          description: "El equipo ha sido actualizado exitosamente.",
        })
      } else {
        // Create new team
        await apiClient.teams.create(data)
        toast({
          title: "Equipo creado",
          description: "El nuevo equipo ha sido creado exitosamente.",
        })
      }

      setIsTeamDialogOpen(false)
      setSelectedTeam(null)
      form.reset()
      loadTeams() // Reload the teams list
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Error al procesar la solicitud",
        variant: "destructive",
      })
    }
  }

  const handleEditTeam = (team: any) => {
    setSelectedTeam(team)
    // Llenar el formulario con los datos del equipo
    form.reset({
      name: team.name,
      color: team.color || "",
      apkDownloadUrl: team.apkDownloadUrl || "",
    })
    setIsTeamDialogOpen(true)
  }

  const handleDeleteTeam = async (teamId: number) => {
    try {
      await apiClient.teams.delete(teamId)
      toast({
        title: "Equipo eliminado",
        description: "El equipo ha sido eliminado del sistema.",
        variant: "destructive",
      })
      loadTeams() // Reload the teams list
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Error al eliminar el equipo",
        variant: "destructive",
      })
    }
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

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Equipos y Ministerios</h1>
            <p className="text-muted-foreground">Cargando equipos...</p>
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
            <h1 className="text-3xl font-bold tracking-tight">Equipos y Ministerios</h1>
            <p className="text-muted-foreground">Error al cargar los equipos</p>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-500 mb-4">{error}</p>
            <Button onClick={loadTeams}>Reintentar</Button>
          </div>
        </div>
      </div>
    )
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
              <Plus className="mr-2 h-4 w-4"/>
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
                  <Label htmlFor="name">Nombre del equipo*</Label>
                  <Input
                    id="name"
                    placeholder="Nombre del equipo"
                    {...form.register("name")}
                    className={form.formState.errors.name ? "border-red-500" : ""}
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="name">Color del equipo*</Label>
                  <Input
                    id="color"
                    placeholder="Color del equipo"
                    {...form.register("color")}
                    className={form.formState.errors.name ? "border-red-500" : ""}
                  />
                  {form.formState.errors.name && (
                    <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
                  )}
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
            <Users className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teams.length}</div>
            <p className="text-xs text-muted-foreground">Equipos registrados</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Equipos Activos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teams.filter(t => t.isActive !== false).length}</div>
            <p className="text-xs text-muted-foreground">Equipos en funcionamiento</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Con Líder</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teams.filter(t => t.leaderId).length}</div>
            <p className="text-xs text-muted-foreground">Equipos con líder asignado</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Apps Disponibles</CardTitle>
            <Download className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{teams.filter(t => t.apkDownloadUrl).length}</div>
            <p className="text-xs text-muted-foreground">Aplicaciones móviles</p>
          </CardContent>
        </Card>
      </div>

      {/* Lista de equipos */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {teams.map((team) => {
          // Default icon and color based on category
          const getTeamIcon = (category: string) => {
            switch (category?.toLowerCase()) {
              case 'worship':
              case 'alabanza':
                return Music
              case 'sound':
              case 'sonido':
                return Mic
              case 'children':
              case 'niños':
                return Baby
              default:
                return Heart
            }
          }

          const getTeamColor = (category: string) => {
            switch (category?.toLowerCase()) {
              case 'worship':
              case 'alabanza':
                return 'bg-blue-500'
              case 'sound':
              case 'sonido':
                return 'bg-green-500'
              case 'children':
              case 'niños':
                return 'bg-yellow-500'
              default:
                return 'bg-red-500'
            }
          }

          const IconComponent = getTeamIcon(team.category)
          const teamColor = getTeamColor(team.category)

          return (
            <Card key={team.id} className="relative">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${teamColor} text-white`}>
                      <IconComponent className="h-5 w-5"/>
                    </div>
                    <div>
                      <CardTitle className="text-lg">{team.name}</CardTitle>
                      <Badge variant="secondary">{team.category || 'General'}</Badge>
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
                        <Download className="h-4 w-4"/>
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => handleEditTeam(team)}>
                      <Edit className="h-4 w-4"/>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteTeam(team.id)}>
                      <Trash2 className="h-4 w-4"/>
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">{team.description || 'Sin descripción'}</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Líder:</span>
                    <span className="font-medium">{team.leaderId ? `ID: ${team.leaderId}` : 'Sin asignar'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Max. Miembros:</span>
                    <span className="font-medium">{team.maxMembers || 'Sin límite'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Estado:</span>
                    <Badge variant={team.isActive !== false ? "default" : "secondary"}>
                      {team.isActive !== false ? "Activo" : "Inactivo"}
                    </Badge>
                  </div>
                  {team.apkDownloadUrl && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">App móvil:</span>
                      <div className="flex items-center space-x-1">
                        <Badge variant="outline" className="text-xs">
                          <Download className="h-3 w-3 mr-1"/>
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
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
              <Input placeholder="Buscar miembros..." className="pl-8"/>
            </div>
            <Select>
              <SelectTrigger className="w-[200px]">
                <SelectValue placeholder="Filtrar por equipo"/>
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
                      <AvatarImage src="/placeholder.svg" alt={member.name}/>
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
                        <Edit className="h-4 w-4"/>
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Trash2 className="h-4 w-4"/>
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
