"use client"

import {useEffect, useState} from "react"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {Badge} from "@/components/ui/badge"
import {Calendar} from "@/components/ui/calendar"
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
import {Textarea} from "@/components/ui/textarea"
import {Plus, CalendarIcon, Clock, MapPin, Users, Edit, Trash2, LoaderCircle, RefreshCcw} from "lucide-react"
import {useToast} from "@/hooks/use-toast"

// Importar validación con Zod
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {eventSchema, type EventFormData} from "@/lib/validations"
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {PermissionGuard, usePermissions} from "@/components/auth/permission-guard";
import ChurchField from "@/components/forms/ChurchField";
import {parseDate} from "@/lib/utils";
import {useBreadcrumbs} from "@/context/BreadcrumbContext";


interface Event {
  id: number
  title: string
  description: string
  date: string
  time: string
  location: string
  category: "culto" | "reunión" | "retiro" | "conferencia" | "evento_especial" | "taller"
  status:  "programado" | "cancelado" | "completado"
  expectedAttendees: number
  churchId: number
  createdAt: string
  updatedAt: string
}

interface Statistics {
  eventsOfMonth: number
  attendanceRate: number
  averageAttendancePerEvent: number
  completedEvents: number
  totalAttendance: number
  upcomingEventsThisWeek: number
}

function EventsContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<any>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [loading, setLoading] = useState(false)
  const [events, setEvents] = useState<Event[]>([])
  const {toast} = useToast()
  const [reload, setReload] = useState<number>(0)
  const [statistics, setStatistics] = useState<Statistics>()
  const {hasPermission} = usePermissions()
  const canCreate = hasPermission('create_events')

  // Configurar react-hook-form con Zod
  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      description: "",
      date: "",
      time: "",
      location: "",
      category: "culto",
      expectedAttendees: 0,
    },
  })

  // Función para manejar el envío del formulario
  const onSubmit = async (data: EventFormData) => {
    try {
      setLoading(true)
      if (!selectedEvent) {
        const response = await fetch("/api/events", {
          method: "POST",
          body: JSON.stringify(data),
        })
        if (!response.ok) {
          throw new Error("Error al crear el evento")
        }
        const event = await response.json()
        if (event.error) {
          throw new Error(event.error)
        }
      } else {
        const response = await fetch(`/api/events/${selectedEvent.id}`, {
          method: "PUT",
          body: JSON.stringify(data),
        })
        if (!response.ok) {
          throw new Error("Error al actualizar el evento")
        }
        const event = await response.json()
        if (event.error) {
          throw new Error(event.error)
        }
      }

      toast({
        title: selectedEvent ? "Evento actualizado" : "Evento creado",
        description: selectedEvent
          ? "El evento ha sido actualizado exitosamente."
          : "El nuevo evento ha sido creado exitosamente.",
      })

      setIsDialogOpen(false)
      setSelectedEvent(null)
      await fetchEvents()
      form.reset()
      setReload(reload + 1)
    } catch (e: any) {
      toast({
        title: selectedEvent ? "Error al actualizar el evento" : "Error al crear el evento",
        description: e.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (event: EventFormData) => {
    setSelectedEvent(event)
    form.reset({
      title: event.title,
      description: event.description,
      date: event.date,
      time: event.time,
      location: event.location,
      category: event.category,
      status: event.status,
      expectedAttendees: event.expectedAttendees || 0,
      churchId: event.churchId
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (eventId: number) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/events/${eventId}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        throw new Error("Error al eliminar el evento")
      }

      const event = await response.json()
      if (event.error) {
        throw new Error(event.error)
      }
      await fetchEvents()
      setReload((prev) => prev++)
    } catch (e: any) {
      toast({
        title: "Error al eliminar el evento",
        description: e.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }

    toast({
      title: "Evento eliminado",
      description: "El evento ha sido eliminado del calendario.",
      variant: "destructive",
    })
  }

  const fetchEvents = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        date: selectedDate ? selectedDate.toISOString().split("T")[0] : ""
      })

      const response = await fetch(`/api/events?${params}`, {
        method: "GET",
      })
      if (!response.ok) {
        throw new Error("Error al obtener los eventos")
      }
      const events = await response.json()
      if (events.error) {
        throw new Error(events.error)
      }

      setEvents(events.data || [])

    } catch (e: any) {
      toast({
        title: "Error al obtener los eventos",
        description: e.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchStatistics = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/events/statistics", {
        method: "GET",
      })
      if (!response.ok) {
        throw new Error("Error al obtener las estadísticas")
      }

      const statistics = await response.json()
      if (statistics.error) {
        throw new Error(statistics.error)
      }

      setStatistics(statistics.data || [])

    } catch (e: any) {
      toast({
        title: "Error al obtener las estadísticas",
        description: e.message,
        variant: "destructive",
      })

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchEvents()
  }, [selectedDate]);

  useEffect(() => {
    fetchStatistics()
  }, [reload]);

  const {setBreadcrumbs} = useBreadcrumbs()
  useEffect(() => {
    setBreadcrumbs([{
      label: "Eventos",
    }])
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Eventos</h1>
          <p className="text-muted-foreground">Gestión de eventos, cultos y actividades de la iglesia</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            {canCreate && (
              <Button
                onClick={() => {
                  setSelectedEvent(null)
                  form.reset()
                }}
              >
                <Plus className="mr-2 h-4 w-4"/>
                Nuevo Evento
              </Button>
            )}
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>{selectedEvent ? "Editar Evento" : "Crear Nuevo Evento"}</DialogTitle>
              <DialogDescription>
                {selectedEvent
                  ? "Actualiza los detalles del evento seleccionado."
                  : "Ingresa los detalles del nuevo evento."}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({field}) => (
                        <FormItem>
                          <FormLabel>Título del evento</FormLabel>
                          <FormControl>
                            <Input placeholder="Nombre del evento" {...field} />
                          </FormControl>
                          <FormMessage/>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Descripción</Label>
                    <Textarea
                      id="description"
                      placeholder="Descripción del evento..."
                      rows={3}
                      {...form.register("description")}
                    />
                    {form.formState.errors.description && (
                      <p className="text-sm text-red-500">{form.formState.errors.description.message}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="date">Fecha</Label>
                      <Input
                        id="date"
                        type="date"
                        {...form.register("date")}
                        className={form.formState.errors.date ? "border-red-500" : ""}
                      />
                      {form.formState.errors.date && (
                        <p className="text-sm text-red-500">{form.formState.errors.date.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time">Hora</Label>
                      <Input
                        id="time"
                        type="time"
                        {...form.register("time")}
                        className={form.formState.errors.time ? "border-red-500" : ""}
                      />
                      {form.formState.errors.time && (
                        <p className="text-sm text-red-500">{form.formState.errors.time.message}</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">Ubicación</Label>
                    <Input
                      id="location"
                      placeholder="Lugar del evento"
                      {...form.register("location")}
                      className={form.formState.errors.location ? "border-red-500" : ""}
                    />
                    {form.formState.errors.location && (
                      <p className="text-sm text-red-500">{form.formState.errors.location.message}</p>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="type">Tipo de evento</Label>
                      <Select value={form.watch("category")}
                              onValueChange={(value) => form.setValue("category", value as any)}>
                        <SelectTrigger className={form.formState.errors.category ? "border-red-500" : ""}>
                          <SelectValue placeholder="Seleccionar tipo"/>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="culto">Culto</SelectItem>
                          <SelectItem value="conferencia">Conferencia</SelectItem>
                          <SelectItem value="retiro">Retiro</SelectItem>
                          <SelectItem value="reunión">Reunión</SelectItem>
                          <SelectItem value="evento_especial">Evento Especial</SelectItem>
                        </SelectContent>
                      </Select>
                      {form.formState.errors.category && (
                        <p className="text-sm text-red-500">{form.formState.errors.category.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="type">Estado</Label>
                      <Select value={form.watch("status")}
                              onValueChange={(value) => form.setValue("status", value as any)}>
                        <SelectTrigger className={form.formState.errors.status ? "border-red-500" : ""}>
                          <SelectValue placeholder="Seleccionar estado"/>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="programado">Programado</SelectItem>
                          <SelectItem value="completado">Completado</SelectItem>
                          <SelectItem value="cancelado">Cancelado</SelectItem>
                        </SelectContent>
                      </Select>
                      {form.formState.errors.status && (
                        <p className="text-sm text-red-500">{form.formState.errors.status.message}</p>
                      )}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="expectedAttendees">Asistentes esperados</Label>
                    <Input
                      id="expectedAttendees"
                      type="number"
                      placeholder="Número estimado de asistentes"
                      onChange={(e) => {
                        var value = e.target.value
                        if (!value) true
                        form.setValue("expectedAttendees", parseInt(value))
                      }}
                    />
                    {form.formState.errors.expectedAttendees && (
                      <p className="text-sm text-red-500">{form.formState.errors.expectedAttendees.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <ChurchField form={form} name="churchId" label="iglesia" placeholder="Seleccione la iglesia"/>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Guardando..." : selectedEvent ? "Actualizar Evento" : "Crear Evento"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Calendario */}
        <Card className="md:col-span-1">
          <CardHeader className=" flex-row">
            <div className="flex flex-col space-y-1.5">
              <CardTitle>Calendario</CardTitle>
              <CardDescription>Selecciona una fecha para ver eventos</CardDescription>
            </div>
            {selectedDate && (
              <Button variant="outline" title="Limpiar filtro" onClick={() => setSelectedDate(undefined)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                     stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                     className="lucide lucide-brush-cleaning-icon lucide-brush-cleaning">
                  <path d="m16 22-1-4"/>
                  <path
                    d="M19 13.99a1 1 0 0 0 1-1V12a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v.99a1 1 0 0 0 1 1"/>
                  <path d="M5 14h14l1.973 6.767A1 1 0 0 1 20 22H4a1 1 0 0 1-.973-1.233z"/>
                  <path d="m8 22 1-4"/>
                </svg>
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} className="rounded-md border"/>
          </CardContent>
        </Card>

        {/* Lista de eventos */}
        <Card className="md:col-span-2">
          <CardHeader className="flex-row justify-between">
            <div className="flex flex-col space-y-1.5">
              <CardTitle>Próximos Eventos</CardTitle>
              <CardDescription>Lista de eventos programados</CardDescription>
            </div>
            <div className="flex items-center gap-2 mb-4">
              {loading && (
                <LoaderCircle className="mr-3 size-5 animate-spin"/>
              )}
              <Button variant="outline" onClick={() => fetchEvents()}><RefreshCcw/></Button>
            </div>
          </CardHeader>
          <CardContent>

            <div className="space-y-4">
              {events.map((event) => (
                <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{event.title}</h4>
                      <Badge
                        variant={
                          event.category === "culto"
                            ? "default"
                            : event.category === "conferencia"
                              ? "secondary"
                              : event.category === "retiro"
                                ? "destructive"
                                : "outline"
                        }
                      >
                        {event.category}
                      </Badge>
                      <Badge variant={event.status === "programado" ? "default" : "secondary"}>{event.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{event.description}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <CalendarIcon className="mr-1 h-3 w-3"/>
                        {event.date}
                      </div>
                      <div className="flex items-center">
                        <Clock className="mr-1 h-3 w-3"/>
                        {event.time}
                      </div>
                      <div className="flex items-center">
                        <MapPin className="mr-1 h-3 w-3"/>
                        {event.location}
                      </div>
                      <div className="flex items-center">
                        <Users className="mr-1 h-3 w-3"/>
                        {event.expectedAttendees} asistentes
                      </div>
                    </div>
                  </div>
                  <div className="flex space-x-2">
                    <PermissionGuard permissions={['edit_events']}>
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(event)}>
                        <Edit className="h-4 w-4"/>
                      </Button>
                    </PermissionGuard>
                    <PermissionGuard permissions={['delete_events']}>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(event.id)}>
                        <Trash2 className="h-4 w-4"/>
                      </Button>
                    </PermissionGuard>
                  </div>
                </div>
              ))}
            </div>
            {events.length === 0 && (
              <div className="items-center content-center h-[25vh]">
                <p className="text-center text-sm text-gray-500">No hay eventos</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Estadísticas de eventos */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eventos del Mes</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.eventsOfMonth}</div>
            <p className="text-xs text-muted-foreground">+3 vs mes anterior</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Asistencia Total</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.totalAttendance}</div>
            <p className="text-xs text-muted-foreground">Promedio: {statistics?.averageAttendancePerEvent} por
              evento</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eventos Completados</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.completedEvents}</div>
            <p className="text-xs text-muted-foreground">67% de cumplimiento</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Próximos Eventos</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.upcomingEventsThisWeek}</div>
            <p className="text-xs text-muted-foreground">Esta semana</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function EventsPage() {
  return (
    <PermissionGuard permissions={['view_events']}>
      <EventsContent/>
    </PermissionGuard>
  )
}