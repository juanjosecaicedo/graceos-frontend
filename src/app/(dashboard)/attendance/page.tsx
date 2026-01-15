"use client"

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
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
import { Checkbox } from "@/components/ui/checkbox"
import { Plus, CalendarIcon, UserCheck, Pencil } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { attendanceSchema, type AttendanceFormData } from "@/lib/validations"
import { DataTable } from "@/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";

interface eventsAttendance {
  id: number
  category: string
  date: string
  attendeesCount: number
  expectedAttendees: number
  percentage: number
  title: string
}

interface Member {
  id: number
  firstName: string
  lastName: string
}

interface Event {
  id: number
  title: string
  category: string
}

interface Statistics {
  activeMembers: number
  averageAttendance: number
  eventsByDateRange: number
  eventsByMonth: number
}

export default function AttendancePage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [loading, setLoading] = useState<boolean>(false)
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined)
  const [eventAttendees, setEventAttendees] = useState<eventsAttendance[]>([])
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [pageSize, setPageSize] = useState<number>(10)
  const [members, setMembers] = useState<Member[]>([])
  const [events, setEvents] = useState<Event[]>([])
  const [services, setServices] = useState<{ id: number, name: string }[]>([])
  const [attendanceType, setAttendanceType] = useState<'event' | 'service'>('event')
  const [statistics, setStatistics] = useState<Statistics>()
  const { toast } = useToast()

  const form = useForm<AttendanceFormData>({
    resolver: zodResolver(attendanceSchema),
    defaultValues: {
      date: "",
      attendees: [],
    },
  })

  const onSubmit = async (data: AttendanceFormData) => {
    try {
      setLoading(true)
      const response = await fetch("/api/attendance", {
        method: "POST",
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error("Error al registrar la asistencia")
      }
      const json = await response.json()
      if (json.error) {
        throw new Error(json.error)
      }

      if (json.data.errors?.length === data.attendees.length) {
        throw new Error("Los miembros ya tienen asistencias")
      }

      toast({
        title: "Asistencia registrada",
        description: "La asistencia ha sido registrada exitosamente.",
      })


      form.reset()
      setIsDialogOpen(false)
      await fetchAttendanceSummary()
      await fetchStatistics()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchAttendanceSummary = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams({
        page: currentPage.toString(),
        perPage: pageSize.toString(),
        date: selectedDate ? format(selectedDate, 'yyyy-MM-dd') : "",
      })

      const response = await fetch(`/api/attendance?${params}`, {
        method: "GET",
      })
      if (!response.ok) {
        throw new Error("Error al obtener la información de asistencia")
      }
      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }
      setEventAttendees(data.data || [])
      setTotalPages(data.total)

    } catch (e: any) {
      toast({
        title: "Error",
        description: e.message,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const columns: ColumnDef<eventsAttendance>[] = [
    {
      accessorKey: 'title',
      header: 'Título',
    },
    {
      accessorKey: 'date',
      header: 'Fecha',
      cell: ({ row }) => {
        const { date } = row.original
        return (
          <span className="text-sm text-gray-500">
            {new Date(date).toLocaleDateString('es-ES', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
            })}
          </span>
        )
      }
    },
    {
      accessorKey: 'attendees',
      header: 'Asistentes',
      cell: ({ row }) => {
        const { attendeesCount, expectedAttendees } = row.original
        return (
          <span>
            {attendeesCount}/{expectedAttendees}
          </span>
        )
      }
    },
    {
      accessorKey: 'percentage',
      header: 'Porcentaje',
      cell: ({ row }) => {
        const { percentage } = row.original
        return (
          <div className="flex items-center space-x-2">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full"
                style={{ width: `${percentage}%` }}
              ></div>
            </div>
            <span className="text-sm font-medium">{percentage}%</span>
          </div>
        )
      }
    },
    {
      accessorKey: 'type',
      header: 'Tipo',
      cell: ({ row }) => {
        return (
          <Badge variant="outline">{row.original.category}</Badge>
        )
      }
    },
    {
      accessorKey: 'actions',
      header: 'Acciones',
      cell: ({ row }) => {
        return (
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              onClick={() => {
                setIsDialogOpen(true)
                console.log(row.original)
                setAttendanceType(row.original.category === 'Evento' ? 'event' : 'service')
                form.reset({
                  date: row.original.date,
                })
              }}
            >
              <Pencil className="mr-2 h-4 w-4" />
              Marcar asistencia
            </Button>
          </div>
        )
      }
    }
  ]

  useEffect(() => {
    fetchAttendanceSummary()
  }, [selectedDate, currentPage, pageSize]);

  const fetchMembers = async () => {
    try {
      const params = new URLSearchParams({
        perPage: "500",
        status: "activo"
      })
      const response = await fetch(`/api/members?${params}`, {
        method: "GET",
      })
      if (!response.ok) {
        throw new Error("Error al obtener la información de miembros")
      }
      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }

      setMembers(data.data || [])
    } catch (e: any) {
      toast({
        title: "Error",
        description: e.message,
        variant: "destructive",
      })
    }
  }
  const fetchEvens = async () => {
    try {
      const params = new URLSearchParams({
        perPage: "100",
      })
      const response = await fetch(`/api/events?${params}`, {
        method: "GET",
      })
      if (!response.ok) {
        throw new Error("Error al obtener la información de los eventos")
      }
      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }

      setEvents(data.data || [])
    } catch (e: any) {
      toast({
        title: "Error",
        description: e.message,
        variant: "destructive",
      })
    }
  }
  const fetchServices = async () => {
    try {
      const params = new URLSearchParams({
        perPage: "100",
      })
      const response = await fetch(`/api/services?${params}`, {
        method: "GET",
      })
      if (!response.ok) {
        throw new Error("Error al obtener la información de los servicios")
      }
      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }
      setServices((data.data || []).map((s: any) => ({ id: s.id, name: s.name })))
    } catch (e: any) {
      toast({
        title: "Error",
        description: e.message,
        variant: "destructive",
      })
    }
  }

  const fetchStatistics = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/attendance/statistics", {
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
    fetchMembers()
    fetchEvens()
    fetchServices()
    fetchStatistics()
  }, []);

  const { setBreadcrumbs } = useBreadcrumbs()
  useEffect(() => {
    setBreadcrumbs([{
      label: "Asistencia",
    }])
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Asistencia</h1>
          <p className="text-muted-foreground">Registro y seguimiento de asistencia a cultos y eventos</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Registrar Asistencia
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle>Registrar Asistencia</DialogTitle>
              <DialogDescription>Registra la asistencia para un evento o servicio.</DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {/* Tipo de asistencia */}
                  <div className="space-y-2">
                    <Label>Tipo</Label>
                    <Select onValueChange={(val) => {
                      setAttendanceType(val as 'event' | 'service')
                      // Clear both ids when switching type
                      form.setValue('eventId', '')
                      form.setValue('serviceId', '')
                    }} defaultValue={attendanceType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar tipo" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="event">Evento</SelectItem>
                        <SelectItem value="service">Servicio</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Fecha */}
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

                  {/* Selector de Evento */}
                  {attendanceType === 'event' && (
                    <FormField
                      control={form.control}
                      name="eventId"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>Evento</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar evento" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {events.map((item, index) => (
                                <SelectItem key={index} value={item.id.toString()}>{item.title}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {/* Selector de Servicio */}
                  {attendanceType === 'service' && (
                    <FormField
                      control={form.control}
                      name="serviceId"
                      render={({ field }) => (
                        <FormItem className="col-span-2">
                          <FormLabel>Servicio</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Seleccionar servicio" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {services.map((item, index) => (
                                <SelectItem key={index} value={item.id.toString()}>{item.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}
                </div>

                <FormField
                  control={form.control}
                  name="attendees"
                  render={() => (
                    <FormItem>
                      <div className="mb-4">
                        <FormLabel className="text-base">Marcar asistencia</FormLabel>
                      </div>
                      {members.map((item) => (
                        <FormField
                          key={item.id}
                          control={form.control}
                          name="attendees"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={item.id}
                                className="flex flex-row items-center gap-2"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(item.id.toString())}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([...field.value, item.id.toString()])
                                        : field.onChange(
                                          field.value?.filter(
                                            (value) => value !== item.id.toString()
                                          )
                                        )
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="text-sm font-normal">
                                  {item.firstName} {item.lastName}
                                </FormLabel>
                              </FormItem>
                            )
                          }}
                        />
                      ))}
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Registrando..." : "Registrar Asistencia"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-4">
        {/* <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Asistencia Promedio</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">113</div>
            <p className="text-xs text-muted-foreground">43% de miembros</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Mejor Asistencia</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">180</div>
            <p className="text-xs text-muted-foreground">Culto Dominical</p>
          </CardContent>
        </Card>
        */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Eventos Registrados</CardTitle>
            <CalendarIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.eventsByDateRange}</div>
            <p className="text-xs text-muted-foreground">Este mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Miembros Activos</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.activeMembers}</div>
            {/*<p className="text-xs text-muted-foreground">75% del total</p>*/}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {/* Calendario */}
        <Card className="md:col-span-1">
          <CardHeader className=" flex-row">
            <div className="flex flex-col space-y-1.5">
              <CardTitle>Calendario</CardTitle>
              <CardDescription>Selecciona una fecha para ver asistencia</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="flex">
            <Calendar mode="single" selected={selectedDate} onSelect={setSelectedDate} className="rounded-md border" />
            {selectedDate && (
              <Button variant="ghost" title="Limpiar filtro" className="ml-auto"
                onClick={() => setSelectedDate(undefined)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  className="lucide lucide-brush-cleaning-icon lucide-brush-cleaning">
                  <path d="m16 22-1-4" />
                  <path
                    d="M19 13.99a1 1 0 0 0 1-1V12a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v.99a1 1 0 0 0 1 1" />
                  <path d="M5 14h14l1.973 6.767A1 1 0 0 1 20 22H4a1 1 0 0 1-.973-1.233z" />
                  <path d="m8 22 1-4" />
                </svg>
              </Button>
            )}
          </CardContent>
        </Card>


        {/* Historial de asistencia */}
        <Card className="md:col-span-3">
          <CardHeader>
            <CardTitle>Historial de Asistencia</CardTitle>
            <CardDescription>Registro de asistencia por evento o servicio</CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={columns}
              data={eventAttendees}
              loading={loading}
              onRefresh={fetchAttendanceSummary}
              pagination={{
                page: currentPage,
                pageSize: pageSize,
                total: totalPages,
                onPageChange: setCurrentPage,
                onPageSizeChange: (pageSize) => {
                  setPageSize(pageSize)
                }
              }}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
