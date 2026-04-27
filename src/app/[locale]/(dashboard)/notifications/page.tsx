"use client"

import {useState, useEffect, useCallback} from "react"
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Badge} from "@/components/ui/badge"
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
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form"
import {Textarea} from "@/components/ui/textarea"
import {Switch} from "@/components/ui/switch"
import {
  Plus,
  Search,
  Bell,
  Send,
  Users,
  Calendar,
  Trash2,
  Eye,
  AlertCircle,
  CheckCircle,
  Loader2,
  Megaphone
} from "lucide-react"
import {useToast} from "@/hooks/use-toast"
import {notificationSchema, type NotificationFormData} from "@/lib/validations"

interface NotificationData {
  id: number
  title: string
  message: string
  type: string
  priority: string
  recipients: string
  date: string
  time: string
  status: string
  read: boolean
}

interface RecipientOption {
  value: string
  label: string
  count?: number
  color?: string
}

interface RecipientOptions {
  general: RecipientOption[]
  teams: RecipientOption[]
}

interface NotificationStats {
  total: number
  sent: number
  thisMonth: number
  readRate: number
  activeUsers: number
}

export default function NotificationsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedNotification, setSelectedNotification] = useState<NotificationData | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [notifications, setNotifications] = useState<NotificationData[]>([])
  const [recipientOptions, setRecipientOptions] = useState<RecipientOptions>({general: [], teams: []})
  const [stats, setStats] = useState<NotificationStats>({total: 0, sent: 0, thisMonth: 0, readRate: 0, activeUsers: 0})
  const [loading, setLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const {toast} = useToast()

  const form = useForm<NotificationFormData>({
    resolver: zodResolver(notificationSchema),
    defaultValues: {
      title: "",
      message: "",
      type: "general",
      priority: "normal",
      recipients: "todos",
      sendNow: true,
    },
  })

  // Cargar datos iniciales
  useEffect(() => {
    fetchNotifications()
    fetchRecipientOptions()
  }, [currentPage, searchTerm, filterType])

  const fetchNotifications = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        page: currentPage.toString(),
        perPage: "10",
        search: searchTerm,
        type: filterType
      })

      const response = await fetch(`/api/notifications?${params}`)
      if (!response.ok) throw new Error("Error al cargar notificaciones")

      const data = await response.json()
      setNotifications(data.data || [])
      setStats(data.stats || {})
      setTotalPages(Math.ceil(data.total / 10))
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar las notificaciones",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchRecipientOptions = async () => {
    try {
      const response = await fetch("/api/notifications/recipients")
      if (response.ok) {
        const options = await response.json()
        setRecipientOptions(options)
      }
    } catch (error) {
      console.error("Error loading recipient options:", error)
    }
  }

  const onSubmit = async (data: NotificationFormData) => {
    try {
      const url = selectedNotification
        ? `/api/notifications/${selectedNotification.id}`
        : "/api/notifications"

      const method = selectedNotification ? "PUT" : "POST"

      const response = await fetch(url, {
        method,
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.details || "Error al procesar notificación")
      }

      const result = await response.json()

      toast({
        title: selectedNotification ? "Notificación actualizada" : "Notificación enviada",
        description: selectedNotification
          ? "La notificación ha sido actualizada exitosamente."
          : `Notificación enviada a ${result.data.recipientCount || 0} destinatarios.`,
      })

      setIsDialogOpen(false)
      setSelectedNotification(null)
      form.reset()
      fetchNotifications()
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Hubo un problema al procesar la notificación.",
        variant: "destructive",
      })
    }
  }

  const handleEdit = (notification: NotificationData) => {
    setSelectedNotification(notification)
    form.reset({
      title: notification.title,
      message: notification.message,
      type: notification.type as any,
      priority: notification.priority as any,
      recipients: notification.recipients,
      sendNow: notification.status === "Enviado",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number) => {
    if (!confirm("¿Estás seguro de eliminar esta notificación?")) return

    try {
      const response = await fetch(`/api/notifications/${id}`, {method: "DELETE"})
      if (!response.ok) throw new Error("Error al eliminar")

      toast({
        title: "Notificación eliminada",
        description: "La notificación ha sido eliminada exitosamente.",
      })
      fetchNotifications()
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudo eliminar la notificación.",
        variant: "destructive",
      })
    }
  }

  const openNewDialog = () => {
    setSelectedNotification(null)
    form.reset({
      title: "",
      message: "",
      type: "general",
      priority: "normal",
      recipients: "todos",
      sendNow: true,
    })
    setIsDialogOpen(true)
  }

  const filteredNotifications = notifications.filter(notification => {
    const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "all" || notification.type === filterType
    return matchesSearch && matchesType
  })

  const getTypeIcon = (type: string) => {
    const icons = {
      member: Users,
      event: Calendar,
      finance: Bell,
      meeting: Megaphone,
      general: Bell,
    }
    const Icon = icons[type as keyof typeof icons] || Bell
    return <Icon className="h-4 w-4"/>
  }

  const getPriorityColor = (priority: string) => {
    const colors = {
      urgente: "bg-red-100 text-red-800 border-red-200",
      alta: "bg-orange-100 text-orange-800 border-orange-200",
      normal: "bg-blue-100 text-blue-800 border-blue-200",
      baja: "bg-gray-100 text-gray-800 border-gray-200",
    }
    return colors[priority as keyof typeof colors] || colors.normal
  }

  const getRecipientLabel = (recipient: string) => {
    const allOptions = [...recipientOptions.general, ...recipientOptions.teams]
    const option = allOptions.find(opt => opt.value === recipient)
    return option?.label || recipient
  }

  const getStatusLabel = (status: string) => {
    const statuses = {
      sent: "Enviado",
      scheduled: "Programado",
      failed: "Error",
      draft: "Borrador",
    }
    return statuses[status as keyof typeof statuses] || statuses.scheduled
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notificaciones</h1>
          <p className="text-muted-foreground">
            Gestiona y envía notificaciones a miembros y equipos
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNewDialog}>
              <Plus className="mr-2 h-4 w-4"/>
              Nueva Notificación
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>
                {selectedNotification ? "Editar Notificación" : "Nueva Notificación"}
              </DialogTitle>
              <DialogDescription>
                {selectedNotification
                  ? "Modifica los detalles de la notificación."
                  : "Crea una nueva notificación para enviar a los miembros."}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Título</FormLabel>
                      <FormControl>
                        <Input placeholder="Título de la notificación" {...field} />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Mensaje</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Contenido de la notificación"
                          className="min-h-[100px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({field}) => (
                      <FormItem>
                        <FormLabel>Tipo</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar tipo"/>
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="general">General</SelectItem>
                            <SelectItem value="member">Miembro</SelectItem>
                            <SelectItem value="event">Evento</SelectItem>
                            <SelectItem value="finance">Finanzas</SelectItem>
                            <SelectItem value="meeting">Reunión</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage/>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="priority"
                    render={({field}) => (
                      <FormItem>
                        <FormLabel>Prioridad</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar prioridad"/>
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="baja">Baja</SelectItem>
                            <SelectItem value="normal">Normal</SelectItem>
                            <SelectItem value="alta">Alta</SelectItem>
                            <SelectItem value="urgente">Urgente</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage/>
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="recipients"
                  render={({field}) => (
                    <FormItem>
                      <FormLabel>Destinatarios</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar destinatarios"/>
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {/* Grupo General */}
                          <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                            General
                          </div>
                          {recipientOptions.general.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}

                          {/* Separador si hay equipos */}
                          {recipientOptions.teams.length > 0 && (
                            <>
                              <div className="border-t mx-2 my-1"/>
                              <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
                                Equipos
                              </div>
                              {recipientOptions.teams.map((option) => (
                                <SelectItem key={option.value} value={option.value}>
                                  <div className="flex items-center gap-2 w-full">
                                    {option.color && (
                                      <div
                                        className="w-3 h-3 rounded-full flex-shrink-0"
                                        style={{backgroundColor: option.color}}
                                      />
                                    )}
                                    <span className="flex-1">{option.label}</span>
                                    {option.count !== undefined && (
                                      <span className="text-muted-foreground text-xs">
                                        ({option.count})
                                      </span>
                                    )}
                                  </div>
                                </SelectItem>
                              ))}
                            </>
                          )}
                        </SelectContent>
                      </Select>
                      <FormMessage/>
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="sendNow"
                  render={({field}) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Enviar ahora</FormLabel>
                        <p className="text-sm text-muted-foreground">
                          Envía la notificación inmediatamente o guárdala como borrador
                        </p>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange}/>
                      </FormControl>
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin"/>
                        Procesando...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4"/>
                        {selectedNotification ? "Actualizar" : "Enviar Notificación"}
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Notificaciones</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
            <p className="text-xs text-muted-foreground">Este mes: {stats.thisMonth}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Enviadas</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.sent}</div>
            <p className="text-xs text-muted-foreground">
              {stats.total > 0 ? Math.round((stats.sent / stats.total) * 100) : 0}% del total
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasa de Lectura</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.readRate}%</div>
            <p className="text-xs text-muted-foreground">Promedio</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuarios Activos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.activeUsers}</div>
            <p className="text-xs text-muted-foreground">Reciben notificaciones</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
          <Input
            placeholder="Buscar notificaciones..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filtrar por tipo"/>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            <SelectItem value="general">General</SelectItem>
            <SelectItem value="member">Miembro</SelectItem>
            <SelectItem value="event">Evento</SelectItem>
            <SelectItem value="finance">Finanzas</SelectItem>
            <SelectItem value="meeting">Reunión</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lista de notificaciones */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Notificaciones</CardTitle>
          <CardDescription>
            Gestiona todas las notificaciones enviadas y programadas
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin"/>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No se encontraron notificaciones
            </div>
          ) : (
            <div className="space-y-4">
              {filteredNotifications.map((notification) => (
                <div
                  key={notification.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent transition-colors"
                >
                  <div className="flex items-start space-x-4 flex-1">
                    <div className="flex-shrink-0">
                      {getTypeIcon(notification.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-medium truncate">{notification.title}</h3>
                        <Badge
                          variant="outline"
                          className={`text-xs ${getPriorityColor(notification.priority)}`}
                        >
                          {notification.priority}
                        </Badge>
                        <Badge
                          variant={notification.status === "Enviado" ? "default" : "secondary"}
                        >
                          {getStatusLabel(notification.status)}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                        {notification.message}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-muted-foreground">
                        <span>📧 {getRecipientLabel(notification.recipients)}</span>
                        <span>📅 {notification.date}</span>
                        <span>🕒 {notification.time}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(notification)}>
                      <Eye className="h-4 w-4"/>
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(notification.id)}
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4"/>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Paginación simple */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
              >
                Anterior
              </Button>
              <span className="flex items-center px-4 text-sm text-muted-foreground">
                Página {currentPage} de {totalPages}
              </span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
              >
                Siguiente
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}