"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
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
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Plus, Search, Bell, Send, Users, Calendar, Trash2, Eye } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { notificationSchema, type NotificationFormData } from "@/lib/validations"

const notificationsData = [
  {
    id: 1,
    title: "Nuevo miembro registrado",
    message: "María González se ha unido a la iglesia y necesita ser asignada a un equipo.",
    type: "member",
    priority: "normal",
    recipients: "Líderes",
    date: "2024-01-21",
    time: "10:30",
    status: "Enviado",
    read: false,
  },
  {
    id: 2,
    title: "Recordatorio: Retiro Juvenil",
    message: "El retiro juvenil será este sábado. Confirmar asistencia y preparativos.",
    type: "event",
    priority: "alta",
    recipients: "Equipo Juvenil",
    date: "2024-01-20",
    time: "15:45",
    status: "Enviado",
    read: true,
  },
  {
    id: 3,
    title: "Donación recibida",
    message: "Se ha recibido una donación de $500 para el proyecto de construcción.",
    type: "finance",
    priority: "normal",
    recipients: "Administradores",
    date: "2024-01-19",
    time: "09:15",
    status: "Enviado",
    read: true,
  },
  {
    id: 4,
    title: "Reunión de emergencia",
    message: "Se convoca a reunión de líderes para mañana a las 7:00 PM por tema urgente.",
    type: "meeting",
    priority: "urgente",
    recipients: "Todos los Líderes",
    date: "2024-01-18",
    time: "20:00",
    status: "Borrador",
    read: false,
  },
]

export default function NotificationsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedNotification, setSelectedNotification] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const { toast } = useToast()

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

  const onSubmit = async (data: NotificationFormData) => {
    try {
      // Simular envío
      await new Promise((resolve) => setTimeout(resolve, 1000))

      toast({
        title: selectedNotification ? "Notificación actualizada" : "Notificación enviada",
        description: selectedNotification
          ? "La notificación ha sido actualizada exitosamente."
          : "La notificación ha sido enviada exitosamente.",
      })

      setIsDialogOpen(false)
      setSelectedNotification(null)
      form.reset()
    } catch (error) {
      toast({
        title: "Error",
        description: "Hubo un problema al procesar la notificación.",
        variant: "destructive",
      })
    }
  }

  const handleEdit = (notification: any) => {
    setSelectedNotification(notification)
    form.reset({
      title: notification.title,
      message: notification.message,
      type: notification.type,
      priority: notification.priority,
      recipients: notification.recipients?.toLowerCase().replace(" ", "-") || "todos",
      sendNow: notification.status === "Enviado",
    })
    setIsDialogOpen(true)
  }

  const handleNewNotification = () => {
    setSelectedNotification(null)
    form.reset()
    setIsDialogOpen(true)
  }

  const filteredNotifications = notificationsData.filter((notification) => {
    const matchesSearch =
      notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      notification.message.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "all" || notification.type === filterType
    return matchesSearch && matchesType
  })

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Notificaciones</h1>
          <p className="text-muted-foreground">Centro de notificaciones y mensajería del sistema</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNewNotification}>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Notificación
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{selectedNotification ? "Editar Notificación" : "Crear Nueva Notificación"}</DialogTitle>
              <DialogDescription>
                {selectedNotification
                  ? "Actualiza la notificación seleccionada."
                  : "Crea y envía una nueva notificación."}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Título</FormLabel>
                      <FormControl>
                        <Input placeholder="Título de la notificación" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mensaje</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Contenido del mensaje..." rows={4} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tipo</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar tipo" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="general">General</SelectItem>
                            <SelectItem value="member">Miembro</SelectItem>
                            <SelectItem value="event">Evento</SelectItem>
                            <SelectItem value="finance">Finanzas</SelectItem>
                            <SelectItem value="meeting">Reunión</SelectItem>
                            <SelectItem value="urgent">Urgente</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Prioridad</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Seleccionar prioridad" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="baja">Baja</SelectItem>
                            <SelectItem value="normal">Normal</SelectItem>
                            <SelectItem value="alta">Alta</SelectItem>
                            <SelectItem value="urgente">Urgente</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="recipients"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Destinatarios</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Seleccionar destinatarios" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="todos">Todos los usuarios</SelectItem>
                          <SelectItem value="administradores">Administradores</SelectItem>
                          <SelectItem value="pastores">Pastores</SelectItem>
                          <SelectItem value="lideres">Líderes</SelectItem>
                          <SelectItem value="miembros">Miembros</SelectItem>
                          <SelectItem value="equipo-juvenil">Equipo Juvenil</SelectItem>
                          <SelectItem value="equipo-alabanza">Equipo de Alabanza</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="sendNow"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Enviar inmediatamente</FormLabel>
                        <div className="text-sm text-muted-foreground">
                          La notificación se enviará tan pronto como se guarde
                        </div>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? (
                      <>Procesando...</>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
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
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Enviadas</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">142</div>
            <p className="text-xs text-muted-foreground">91% del total</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Tasa de Lectura</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">78%</div>
            <p className="text-xs text-muted-foreground">Promedio</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Usuarios Activos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">198</div>
            <p className="text-xs text-muted-foreground">Reciben notificaciones</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar notificaciones..."
            className="pl-8"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filtrar por tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Todos los tipos</SelectItem>
            <SelectItem value="general">General</SelectItem>
            <SelectItem value="member">Miembro</SelectItem>
            <SelectItem value="event">Evento</SelectItem>
            <SelectItem value="finance">Finanzas</SelectItem>
            <SelectItem value="meeting">Reunión</SelectItem>
            <SelectItem value="urgent">Urgente</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Lista de notificaciones */}
      <div className="space-y-4">
        {filteredNotifications.map((notification) => (
          <Card key={notification.id} className={!notification.read ? "border-l-4 border-l-blue-500" : ""}>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <CardTitle className="text-lg">{notification.title}</CardTitle>
                    {!notification.read && <Badge variant="default">Nuevo</Badge>}
                    <Badge
                      variant={
                        notification.priority === "urgente"
                          ? "destructive"
                          : notification.priority === "alta"
                            ? "default"
                            : "secondary"
                      }
                    >
                      {notification.priority}
                    </Badge>
                    <Badge variant="outline">{notification.type}</Badge>
                    <Badge variant={notification.status === "Enviado" ? "default" : "secondary"}>
                      {notification.status}
                    </Badge>
                  </div>
                  <CardDescription className="mb-3">{notification.message}</CardDescription>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <div className="flex items-center">
                      <Users className="mr-1 h-3 w-3" />
                      {notification.recipients}
                    </div>
                    <div className="flex items-center">
                      <Calendar className="mr-1 h-3 w-3" />
                      {notification.date} - {notification.time}
                    </div>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button variant="ghost" size="sm" onClick={() => handleEdit(notification)}>
                    <Eye className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="sm">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>
    </div>
  )
}
