"use client"
export const dynamic = "force-dynamic"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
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
import { Textarea } from "@/components/ui/textarea"
import { Plus, CalendarIcon, Clock, MapPin, Users, Edit, Trash2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

// Importar validación con Zod
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { eventSchema, type EventFormData } from "@/lib/validations"

const eventsData = [
  {
    id: 1,
    title: "Culto Dominical",
    description: "Servicio dominical regular con alabanza y predicación",
    date: "2024-01-21",
    time: "10:00",
    location: "Santuario Principal",
    type: "Culto",
    status: "Programado",
    attendees: 180,
    responsible: "Pastor Juan",
  },
  {
    id: 2,
    title: "Retiro Juvenil",
    description: "Retiro espiritual para jóvenes de 15-25 años",
    date: "2024-01-27",
    time: "08:00",
    location: "Centro de Retiros El Refugio",
    type: "Retiro",
    status: "Programado",
    attendees: 45,
    responsible: "Líder Carlos",
  },
  {
    id: 3,
    title: "Reunión de Líderes",
    description: "Reunión mensual de coordinación de líderes",
    date: "2024-01-24",
    time: "19:00",
    location: "Sala de Conferencias",
    type: "Reunión",
    status: "Programado",
    attendees: 12,
    responsible: "Pastor Juan",
  },
  {
    id: 4,
    title: "Conferencia Familiar",
    description: "Conferencia sobre fortalecimiento familiar",
    date: "2024-01-19",
    time: "18:00",
    location: "Santuario Principal",
    type: "Conferencia",
    status: "Completado",
    attendees: 120,
    responsible: "Pastor Invitado",
  },
]

export default function EventsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<any>(null)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
  const { toast } = useToast()

  // Configurar react-hook-form con Zod
  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      description: "",
      date: "",
      time: "",
      location: "",
      type: "culto",
      responsible: "",
      expectedAttendees: "",
    },
  })

  // Función para manejar el envío del formulario
  const handleSubmit = (data: EventFormData) => {
    console.log("Event data:", data)
    toast({
      title: selectedEvent ? "Evento actualizado" : "Evento creado",
      description: selectedEvent
        ? "El evento ha sido actualizado exitosamente."
        : "El nuevo evento ha sido creado exitosamente.",
    })
    setIsDialogOpen(false)
    setSelectedEvent(null)
    form.reset()
  }

  const handleEdit = (event: any) => {
    setSelectedEvent(event)
    // Llenar el formulario con los datos del evento
    form.reset({
      title: event.title,
      description: event.description,
      date: event.date,
      time: event.time,
      location: event.location,
      type: event.type.toLowerCase(),
      responsible: event.responsible,
      expectedAttendees: event.attendees?.toString() || "",
    })
    setIsDialogOpen(true)
  }

  const handleDelete = (eventId: number) => {
    toast({
      title: "Evento eliminado",
      description: "El evento ha sido eliminado del calendario.",
      variant: "destructive",
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Eventos</h1>
          <p className="text-muted-foreground">Gestión de eventos, cultos y actividades de la iglesia</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button
              onClick={() => {
                setSelectedEvent(null)
                form.reset()
              }}
            >
              <Plus className="mr-2 h-4 w-4" />
              Nuevo Evento
            </Button>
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
            <form onSubmit={form.handleSubmit(handleSubmit)}>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título del evento</Label>
                  <Input
                    id="title"
                    placeholder="Nombre del evento"
                    {...form.register("title")}
                    className={form.formState.errors.title ? "border-red-500" : ""}
                  />
                  {form.formState.errors.title && (
                    <p className="text-sm text-red-500">{form.formState.errors.title.message}</p>
                  )}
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
                    <Select value={form.watch("type")} onValueChange={(value) => form.setValue("type", value as any)}>
                      <SelectTrigger className={form.formState.errors.type ? "border-red-500" : ""}>
                        <SelectValue placeholder="Seleccionar tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="culto">Culto</SelectItem>
                        <SelectItem value="conferencia">Conferencia</SelectItem>
                        <SelectItem value="retiro">Retiro</SelectItem>
                        <SelectItem value="reunión">Reunión</SelectItem>
                        <SelectItem value="evento especial">Evento Especial</SelectItem>
                      </SelectContent>
                    </Select>
                    {form.formState.errors.type && (
                      <p className="text-sm text-red-500">{form.formState.errors.type.message}</p>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="responsible">Responsable</Label>
                    <Input
                      id="responsible"
                      placeholder="Persona responsable"
                      {...form.register("responsible")}
                      className={form.formState.errors.responsible ? "border-red-500" : ""}
                    />
                    {form.formState.errors.responsible && (
                      <p className="text-sm text-red-500">{form.formState.errors.responsible.message}</p>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expectedAttendees">Asistentes esperados</Label>
                  <Input
                    id="expectedAttendees"
                    type="number"
                    placeholder="Número estimado de asistentes"
                    {...form.register("expectedAttendees")}
                  />
                  {form.formState.errors.expectedAttendees && (
                    <p className="text-sm text-red-500">{form.formState.errors.expectedAttendees.message}</p>
                  )}
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {form.formState.isSubmitting ? "Guardando..." : selectedEvent ? "Actualizar Evento" : "Crear Evento"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Calendario */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Calendario</CardTitle>
            <CardDescription>Selecciona una fecha para ver eventos</CardDescription>
          </CardHeader>
          <CardContent>
            <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} className="rounded-md border" />
          </CardContent>
        </Card>

        {/* Lista de eventos */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Próximos Eventos</CardTitle>
            <CardDescription>Lista de eventos programados</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {eventsData.map((event) => (
                <div key={event.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold">{event.title}</h4>
                      <Badge
                        variant={
                          event.type === "Culto"
                            ? "default"
                            : event.type === "Conferencia"
                              ? "secondary"
                              : event.type === "Retiro"
                                ? "destructive"
                                : "outline"
                        }
                      >
                        {event.type}
                      </Badge>
                      <Badge variant={event.status === "Programado" ? "default" : "secondary"}>{event.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{event.description}</p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <CalendarIcon className="mr-1 h-3 w-3" />
                        {event.date}
                      </div>
                      <div className="flex items-center">
                        <Clock className="mr-1 h-3 w-3" />
                        {event.time}
                      </div>
                      <div className="flex items-center">
                        <MapPin className="mr-1 h-3 w-3" />
                        {event.location}
                      </div>
                      <div className="flex items-center">
                        <Users className="mr-1 h-3 w-3" />
                        {event.attendees} asistentes
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">Responsable: {event.responsible}</p>
                  </div>
                  <div className="flex space-x-2">
                    <Button variant="ghost" size="sm" onClick={() => handleEdit(event)}>
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDelete(event.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Estadísticas de eventos */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eventos del Mes</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">+3 vs mes anterior</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Asistencia Total</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,240</div>
            <p className="text-xs text-muted-foreground">Promedio: 103 por evento</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eventos Completados</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">67% de cumplimiento</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Próximos Eventos</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4</div>
            <p className="text-xs text-muted-foreground">Esta semana</p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
