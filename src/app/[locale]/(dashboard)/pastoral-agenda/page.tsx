"use client"

import React, { useState, useEffect } from "react"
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
import { Clock, User, MapPin, Plus, Search, CalendarIcon, PersonStanding, Loader2 } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { pastoralAppointmentSchema, type PastoralAppointmentFormData } from "@/lib/validations"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { usePermissions } from "@/components/auth/permission-guard";
import MemberComboboxField from "@/components/Member"

interface Appointment {
  id: number
  title: string
  type: "consejeria" | "visita" | "reunion" | "oracion"
  person: string
  date: string
  time: string
  location: string
  priority: "baja" | "media" | "alta"
  status: "programada" | "completada" | "cancelada"
  notes?: string
  isRecurring?: boolean
  sendReminder?: boolean
  pastor?: {
    fullName: string
    email: string,
    color: string
  }
  privacy?: "publica" | "privada"
  color?: string
  pastorId?: number
  createdAt?: string
  updatedAt?: string
}

// API functions
const fetchAppointments = async (filters: {
  search?: string
  type?: string
  status?: string
  priority?: string
  page?: number
  perPage?: number
}) => {
  const params = new URLSearchParams()
  if (filters.search) params.append('search', filters.search)
  if (filters.type && filters.type !== 'all') params.append('type', filters.type)
  if (filters.status && filters.status !== 'all') params.append('status', filters.status)
  if (filters.priority) params.append('priority', filters.priority)
  if (filters.page) params.append('page', filters.page.toString())
  if (filters.perPage) params.append('perPage', filters.perPage.toString())

  const response = await fetch(`/api/appointments?${params}`)
  if (!response.ok) {
    throw new Error('Error al cargar las citas')
  }
  return response.json()
}

const createAppointment = async (data: PastoralAppointmentFormData) => {
  const response = await fetch('/api/appointments', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })

  if (!response.ok) {
    throw new Error('Error al crear la cita')
  }
  return response.json()
}

const typeLabels = {
  consejeria: "Consejería",
  visita: "Visita",
  reunion: "Reunión",
  oracion: "Oración",
}

const priorityColors = {
  baja: "bg-green-100 text-green-800",
  media: "bg-yellow-100 text-yellow-800",
  alta: "bg-red-100 text-red-800",
}

const statusColors = {
  programada: "bg-blue-100 text-blue-800",
  completada: "bg-green-100 text-green-800",
  cancelada: "bg-gray-100 text-gray-800",
}

export default function PastoralAgendaPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedType, setSelectedType] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const { toast } = useToast()
  const { hasPermission } = usePermissions()
  const catCreate = hasPermission("create_pastoral_agenda")
  const catUpdate = hasPermission("update_pastoral_agenda")

  const form = useForm<PastoralAppointmentFormData>({
    resolver: zodResolver(pastoralAppointmentSchema),
    defaultValues: {
      title: "",
      type: undefined,
      person: "",
      date: new Date(),
      time: "",
      location: "",
      priority: undefined,
      notes: "",
    },
  })

  // Load appointments on component mount
  useEffect(() => {
    loadAppointments()
  }, [])

  // Reload appointments when filters change
  useEffect(() => {
    loadAppointments()
  }, [searchTerm, selectedType, selectedStatus])

  const loadAppointments = async () => {
    try {
      setLoading(true)
      const data = await fetchAppointments({
        search: searchTerm || undefined,
        type: selectedType !== 'all' ? selectedType : undefined,
        status: selectedStatus !== 'all' ? selectedStatus : undefined,
        page: 1,
        perPage: 50
      })
      setAppointments(data.data || [])
    } catch (error) {
      toast({
        title: "Error",
        description: "No se pudieron cargar las citas",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const types = ["all", "consejeria", "visita", "reunion", "oracion"]
  const statuses = ["all", "programada", "completada", "cancelada"]

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesSearch =
      appointment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.person.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = selectedType === "all" || appointment.type === selectedType
    const matchesStatus = selectedStatus === "all" || appointment.status === selectedStatus

    return matchesSearch && matchesType && matchesStatus
  })

  const onSubmit = async (data: PastoralAppointmentFormData) => {
    try {
      setSubmitting(true)
      const response = await createAppointment(data)

      // Reload appointments to get the latest data
      await loadAppointments()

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
    } finally {
      setSubmitting(false)
    }
  }

  const updateAppointmentStatus = async (id: number, status: Appointment["status"]) => {

    try {
      setLoading(true)
      const response = await fetch(`/api/appointments/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status
        })
      })
      if (!response.ok) {
        throw new Error('Error al actualizar la cita')
      }

      toast({
        title: "Cita actualizada",
        description: "La cita ha sido actualizada exitosamente.",
      })

      setAppointments(
        appointments.map((appointment) => (appointment.id === id ? { ...appointment, status } : appointment)),
      )
    } catch (e) {

    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Citas</h1>
          <p className="text-muted-foreground">Administración de citas, consejerías y visitas</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            {catCreate ? (
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Nueva Cita
              </Button>
            ) : <></>}
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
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
                <div className="grid grid-cols-2 gap-2">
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
                            <SelectItem value="consejeria">Consejería</SelectItem>
                            <SelectItem value="visita">Visita</SelectItem>
                            <SelectItem value="reunion">Reunión</SelectItem>
                            <SelectItem value="oracion">Oración</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="person"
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
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem className="flex flex-col mt-2">
                        <FormLabel>Fecha</FormLabel>
                        <Popover>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                variant={"outline"}
                                className={cn(
                                  "pl-3 text-left font-normal",
                                  !field.value && "text-muted-foreground"
                                )}
                              >
                                {field.value ? (
                                  format(field.value, "yyy-MM-dd")
                                ) : (
                                  <span>Fecha</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                              mode="single"
                              selected={field.value}
                              onSelect={field.onChange}
                              disabled={(date) =>
                                date > new Date() || date < new Date("1900-01-01")
                              }
                              captionLayout="dropdown"
                            />
                          </PopoverContent>
                        </Popover>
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

                <div className="grid grid-cols-2 gap-2">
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
                            <SelectItem value="baja">Baja</SelectItem>
                            <SelectItem value="media">Media</SelectItem>
                            <SelectItem value="alta">Alta</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="pastorId"
                  render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Pastor</FormLabel>
                      <MemberComboboxField
                        type='formField'
                        field={field}
                        name="pastorId"
                        filterPastor
                        placeholder="Pastor asignado"
                      />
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
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Agendando..." : "Agendar Cita"}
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
      {loading && (
        <div>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Citas</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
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
            <div className="text-2xl font-bold">{appointments.filter((a) => a.status === "programada").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completadas</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appointments.filter((a) => a.status === "completada").length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Alta Prioridad</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{appointments.filter((a) => a.priority === "alta").length}</div>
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
                      {appointment.priority === "baja" ? "Baja" : appointment.priority === "media" ? "Media" : "Alta"}
                    </Badge>
                    <Badge className={statusColors[appointment.status]}>
                      {appointment.status === "programada"
                        ? "Programada"
                        : appointment.status === "completada"
                          ? "Completada"
                          : "Cancelada"}
                    </Badge>
                  </div>
                  <CardDescription>{appointment.person}</CardDescription>
                </div>
                <div className="flex space-x-2">
                  {(appointment.status === "programada" && catUpdate) && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={loading}
                        onClick={() => updateAppointmentStatus(appointment.id, "completada")}
                      >
                        Completar
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={loading}
                        onClick={() => updateAppointmentStatus(appointment.id, "cancelada")}
                      >
                        Cancelar
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 md:grid-cols-4">
                <div className="flex items-center space-x-2">
                  <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{appointment.date}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{appointment.time}</span>
                </div>
                {appointment.pastor && (
                  <div className="flex items-center space-x-2">
                    <PersonStanding className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{appointment.pastor.fullName}</span>
                  </div>
                )}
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
          <CalendarIcon className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-2 text-sm font-semibold">No se encontraron citas</h3>
          <p className="mt-1 text-sm text-muted-foreground">Intenta ajustar los filtros de búsqueda</p>
        </div>
      )}
    </div>
  )
}
