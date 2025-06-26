"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Calendar, Clock, User, MapPin, Plus, Search } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { pastoralAppointmentSchema, type PastoralAppointmentFormData } from "@/lib/validations"

interface Appointment {
  id: string
  title: string
  type: "counseling" | "visit" | "meeting" | "prayer"
  member: string
  date: string
  time: string
  location: string
  priority: "low" | "medium" | "high"
  status: "scheduled" | "completed" | "cancelled"
  notes: string
}

const mockAppointments: Appointment[] = [
  {
    id: "1",
    title: "Consejería Matrimonial",
    type: "counseling",
    member: "Juan y María Pérez",
    date: "2024-01-20",
    time: "10:00",
    location: "Oficina Pastoral",
    priority: "high",
    status: "scheduled",
    notes: "Problemas de comunicación en el matrimonio",
  },
  {
    id: "2",
    title: "Visita Hospitalaria",
    type: "visit",
    member: "Ana García",
    date: "2024-01-20",
    time: "15:30",
    location: "Hospital Central",
    priority: "high",
    status: "scheduled",
    notes: "Cirugía programada, necesita oración y apoyo",
  },
  {
    id: "3",
    title: "Reunión de Liderazgo",
    type: "meeting",
    member: "Equipo Pastoral",
    date: "2024-01-21",
    time: "19:00",
    location: "Sala de Reuniones",
    priority: "medium",
    status: "scheduled",
    notes: "Planificación del próximo trimestre",
  },
  {
    id: "4",
    title: "Oración por Sanidad",
    type: "prayer",
    member: "Carlos Rodríguez",
    date: "2024-01-19",
    time: "18:00",
    location: "Iglesia",
    priority: "medium",
    status: "completed",
    notes: "Oración por sanidad física y emocional",
  },
]

const typeLabels = {
  counseling: "Consejería",
  visit: "Visita",
  meeting: "Reunión",
  prayer: "Oración",
}

const priorityColors = {
  low: "bg-green-100 text-green-800",
  medium: "bg-yellow-100 text-yellow-800",
  high: "bg-red-100 text-red-800",
}

const statusColors = {
  scheduled: "bg-blue-100 text-blue-800",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-800",
}

export default function PastoralAgendaPage() {
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedType, setSelectedType] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const { toast } = useToast()

  const form = useForm<PastoralAppointmentFormData>({
    resolver: zodResolver(pastoralAppointmentSchema),
    defaultValues: {
      title: "",
      type: undefined,
      member: "",
      date: "",
      time: "",
      location: "",
      priority: undefined,
      notes: "",
    },
  })

  const types = ["all", "counseling", "visit", "meeting", "prayer"]
  const statuses = ["all", "scheduled", "completed", "cancelled"]

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesSearch =
      appointment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.member.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = selectedType === "all" || appointment.type === selectedType
    const matchesStatus = selectedStatus === "all" || appointment.status === selectedStatus

    return matchesSearch && matchesType && matchesStatus
  })

  const onSubmit = async (data: PastoralAppointmentFormData) => {
    try {
      // Simular envío
      await new Promise((resolve) => setTimeout(resolve, 1000))

      const newAppointment: Appointment = {
        id: Date.now().toString(),
        title: data.title,
        type: data.type,
        member: data.member,
        date: data.date,
        time: data.time,
        location: data.location,
        priority: data.priority,
        status: "scheduled",
        notes: data.notes || "",
      }

      setAppointments([newAppointment, ...appointments])

      toast({
        title: "Cita agendada",
        description: "La cita ha sido agendada exitosamente.",
      })

      form.reset()
      setIsAddDialogOpen(false)
    } catch (error) {
      toast({
        title: "Error",
        description: "Hubo un problema al agendar la cita.",
        variant: "destructive",
      })
    }
  }

  const updateAppointmentStatus = (id: string, status: Appointment["status"]) => {
    setAppointments(
      appointments.map((appointment) => (appointment.id === id ? { ...appointment, status } : appointment)),
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Agenda Pastoral</h1>
          <p className="text-muted-foreground">Gestiona citas, consejerías y visitas pastorales</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Nueva Cita
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Agendar Nueva Cita</DialogTitle>
              <DialogDescription>Programa una nueva actividad pastoral</DialogDescription>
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
                        <Input placeholder="Título de la cita" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Tipo</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona el tipo" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="counseling">Consejería</SelectItem>
                          <SelectItem value="visit">Visita</SelectItem>
                          <SelectItem value="meeting">Reunión</SelectItem>
                          <SelectItem value="prayer">Oración</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="member"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Persona/Grupo</FormLabel>
                      <FormControl>
                        <Input placeholder="Nombre de la persona o grupo" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-2">
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Fecha</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="time"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Hora</FormLabel>
                        <FormControl>
                          <Input type="time" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Ubicación</FormLabel>
                      <FormControl>
                        <Input placeholder="Lugar de la cita" {...field} />
                      </FormControl>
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
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Selecciona la prioridad" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="low">Baja</SelectItem>
                          <SelectItem value="medium">Media</SelectItem>
                          <SelectItem value="high">Alta</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notas</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Notas adicionales..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Agendando..." : "Agendar Cita"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filtros y búsqueda */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar citas..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={selectedType} onValueChange={setSelectedType}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            {types.map((type) => (
              <SelectItem key={type} value={type}>
                {type === "all" ? "Todos los tipos" : typeLabels[type as keyof typeof typeLabels]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={selectedStatus} onValueChange={setSelectedStatus}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Estado" />
          </SelectTrigger>
          <SelectContent>
            {statuses.map((status) => (
              <SelectItem key={status} value={status}>
                {status === "all"
                  ? "Todos los estados"
                  : status === "scheduled"
                    ? "Programadas"
                    : status === "completed"
                      ? "Completadas"
                      : "Canceladas"}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Citas</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appointments.length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Programadas</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appointments.filter((a) => a.status === "scheduled").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completadas</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appointments.filter((a) => a.status === "completed").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alta Prioridad</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appointments.filter((a) => a.priority === "high").length}</div>
          </CardContent>
        </Card>
      </div>

      {/* Lista de citas */}
      <div className="space-y-4">
        {filteredAppointments.map((appointment) => (
          <Card key={appointment.id} className="hover:shadow-md transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <CardTitle className="text-lg">{appointment.title}</CardTitle>
                    <Badge variant="outline">{typeLabels[appointment.type]}</Badge>
                    <Badge className={priorityColors[appointment.priority]}>
                      {appointment.priority === "low" ? "Baja" : appointment.priority === "medium" ? "Media" : "Alta"}
                    </Badge>
                    <Badge className={statusColors[appointment.status]}>
                      {appointment.status === "scheduled"
                        ? "Programada"
                        : appointment.status === "completed"
                          ? "Completada"
                          : "Cancelada"}
                    </Badge>
                  </div>
                  <CardDescription>{appointment.member}</CardDescription>
                </div>
                <div className="flex space-x-2">
                  {appointment.status === "scheduled" && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateAppointmentStatus(appointment.id, "completed")}
                      >
                        Completar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => updateAppointmentStatus(appointment.id, "cancelled")}
                      >
                        Cancelar
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 md:grid-cols-3">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{appointment.date}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{appointment.time}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{appointment.location}</span>
                </div>
              </div>
              {appointment.notes && (
                <div className="mt-3 p-3 bg-muted rounded-md">
                  <p className="text-sm">{appointment.notes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredAppointments.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-2 text-sm font-semibold">No se encontraron citas</h3>
          <p className="mt-1 text-sm text-muted-foreground">Intenta ajustar los filtros de búsqueda</p>
        </div>
      )}
    </div>
  )
}
