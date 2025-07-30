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
import {Plus, Search, Users, Music, Mic, Heart, Baby, Edit, Trash2, Download, UserPen} from "lucide-react"
import {useToast} from "@/hooks/use-toast"

// Importar validación con Zod
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {teamSchema, type TeamFormData} from "@/lib/validations"
import {apiClient} from "@/lib/api-client"
import {Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {ColorSelectField} from "@/components/forms/ColorSelectField";
import {ProtectedRoute} from "@/components/auth/protected-route";
import {PermissionGuard, usePermissions} from "@/components/auth/permission-guard";
import {ColumnDef} from "@tanstack/react-table";
import {DataTable, DataTableFilter} from "@/components/data-table";
import {PaginatedResponse} from "@/lib/searchCriteriaBuilder";
import FormMemberTeams from "@/app/(dashboard)/teams/form-member-teams";
import {Tooltip, TooltipContent, TooltipTrigger} from "@/components/ui/tooltip";


interface Teams {
  id: number
  name: string
  color: string
  members: MembersTeam[]
  apkDownloadUrl: string
}

interface MembersTeam {
  id: number,
  member: Members
}

interface Members {
  id: number
  firstName: string
  lastName: string
  color: string
}

function TeamsPageContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const [selectedTeam, setSelectedTeam] = useState<any>(null)
  const [teams, setTeams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [totalTeams, setTotalTeams] = useState<number>(0)
  const [pageSize, setPageSize] = useState<number>(10)
  const [searchTerm, setSearchTerm] = useState("")

  const [error, setError] = useState<string | null>(null)
  const {toast} = useToast()
  const permission = usePermissions()

  const canEdit = permission.hasPermission('edit_teams')
  const canDelete = permission.hasPermission('delete_teams')
  const [isDialogOpenMember, setIsDialogOpenMember] = useState(false)
  const [selectedTeamId, setSelectedTeamId] = useState<number | null>(null)

  // Configurar react-hook-form con Zod
  const form = useForm({
    resolver: zodResolver(teamSchema),
    defaultValues: {
      name: "",
      color: "",
      apkDownloadUrl: "",
    },
  })

  // Column definitions for the DataTable
  const columns: ColumnDef<Teams>[] = [
    {
      accessorKey: 'name',
      header: 'Nombre del equipo',
      cell: ({row}) => {
        return (
          <div className="space-y-1">
            {row.original.name}
          </div>
        )
      }
    },
    {
      accessorKey: "members",
      header: "Miembros",
      cell: ({row}) => {
        return (
          <div className="flex">
            {row.original.members.map((member: MembersTeam, index) => (
              <Tooltip key={index}>
                <TooltipTrigger asChild>
                  <Avatar className='ring-background ring-2 transition-all duration-300 ease-in-out'>
                    <AvatarFallback className='text-xs' style={{backgroundColor: member.member.color}}>
                      {member.member.firstName[0]}
                      {member.member.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                </TooltipTrigger>
                <TooltipContent>{member.member.firstName} {member.member.lastName}</TooltipContent>
              </Tooltip>
            ))}
            <div>
              <Button className="rounded-full h-10 w-10" title="Agregar miembro" variant="outline" onClick={() => {
                setSelectedTeamId(row.original.id)
                setIsDialogOpenMember(true)
              }}>
                {row.original.members.length > 0 ? <UserPen/> : <Plus/>}
              </Button>
            </div>
          </div>
        )
      }
    }
  ]

  // API Functions
  const fetchTeams = async () => {
    try {
      setLoading(true)
      setError(null)

      const params = new URLSearchParams({
        page: currentPage.toString(),
        perPage: pageSize.toString(),
        ...(searchTerm && {search: searchTerm})
      })

      const response = await fetch(`/api/teams?${params}`)
      if (!response.ok) throw new Error('Error al cargar los equipos')

      const data: PaginatedResponse<Teams> = await response.json()
      setTeams(data.data)
      setTotalTeams(data.total)
      setTotalPages(data.total)

    } catch (err) {
      toast({
        title: "Error",
        description: "No se pudieron cargar los equipos",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  // Load teams data on component mount
  useEffect(() => {
    fetchTeams()
  }, [currentPage, searchTerm, pageSize])


  // Función para manejar el envío del formulario
  const onSubmit = async (data: TeamFormData) => {
    try {
      setLoading(true)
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

      setIsDialogOpen(false)
      setSelectedTeam(null)
      form.reset()
      await fetchTeams() // Reload the teams list
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Error al procesar la solicitud",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (team: any) => {
    setSelectedTeam(team)
    // Llenar el formulario con los datos del equipo
    form.reset({
      name: team.name,
      color: team.color || "",
      apkDownloadUrl: team.apkDownloadUrl || "",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (teamId: number | string) => {
    try {
      setLoading(true)
      const response = await fetch(`/teams/${teamId}`, {
        method: 'DELETE'
      })
      if (!response.ok) {
        throw new Error('Error al eliminar el equipo')
      }

      toast({
        title: "Equipo eliminado",
        description: "El equipo ha sido eliminado del sistema.",
        variant: "destructive",
      })
      await fetchTeams() // Reload the teams list
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Error al eliminar el equipo",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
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

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Equipos y Ministerios</h1>
          <p className="text-muted-foreground">Gestión de equipos de trabajo y ministerios de la iglesia</p>
        </div>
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


      {/* DataTable with integrated filters and actions */}
      <DataTable
        columns={columns}
        data={teams}
        filters={[]}
        loading={loading}
        searchKey="name"
        searchPlaceholder="Buscar equipos..."
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRefresh={fetchTeams}
        pagination={{
          page: currentPage,
          pageSize: pageSize,
          total: totalTeams,
          onPageChange: setCurrentPage,
          onPageSizeChange: (pageSize) => {
            // Handle page size change if needed
            setPageSize(pageSize)
            console.log('Page size changed to:', pageSize)
          }
        }}
        toolbar={
          <PermissionGuard permissions={['create_teams']}>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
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
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid gap-4 py-4">
                      <div className="space-y-2">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({field}) => (
                            <FormItem>
                              <FormLabel>Nombre del equipo*</FormLabel>
                              <FormControl>
                                <Input placeholder="Nombre del equipo"
                                       className={form.formState.errors.name ? "border-red-500" : ""} {...field} />
                              </FormControl>
                              <FormMessage/>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="space-y-2">
                        <ColorSelectField control={form.control} name="color" label="Color*"/>
                      </div>
                      <div className="space-y-2">
                        <FormField
                          control={form.control}
                          name="apkDownloadUrl"
                          render={({field}) => (
                            <FormItem>
                              <FormLabel>URL de descarga APK (opcional)</FormLabel>
                              <FormControl>
                                <Input placeholder="https://example.com/app.apk"
                                       className={form.formState.errors.apkDownloadUrl ? "border-red-500" : ""}  {...field} />
                              </FormControl>
                              <FormDescription>
                                Proporciona un enlace directo para descargar la aplicación móvil del equipo
                              </FormDescription>
                              <FormMessage/>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting ? "Guardando..." : selectedTeam ? "Actualizar Equipo" : "Crear Equipo"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </PermissionGuard>
        }
        showConfirmOnDelete={true}
        enableSelection={false}
        enableSorting={true}
      />

      <FormMemberTeams
        isDialogOpenMember={isDialogOpenMember}
        setIsDialogOpenMember={setIsDialogOpenMember}
        selectedTeamId={selectedTeamId}
        setSelectedTeamId={setSelectedTeamId}
      />

    </div>
  )
}

export default function TeamsPage() {
  return (
    <ProtectedRoute requiredPermissions={['view_teams']}>
      <TeamsPageContent/>
    </ProtectedRoute>
  )
}