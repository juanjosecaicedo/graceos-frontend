"use client"

import {useEffect, useMemo, useState} from "react"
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
import {useBreadcrumbs} from "@/context/BreadcrumbContext";
import Schedule from "@/app/(dashboard)/events/schedule";
import {EventFilters, Event, EventCreateData} from "@/types/events";
import {useEvents, useEventsStatistics} from "@/hooks/queries/useEvents";
import Statistics from "@/app/(dashboard)/events/statistics";
import {ColumnDef} from "@tanstack/react-table";
import {DataTable} from "@/components/data-table";
import {formatDateTime} from "@/lib/utils";
import {addHours, format, parseISO, setHours, setMinutes} from "date-fns";
import {useEventsMutations} from "@/hooks/mutations/useEventsMutations";
import {useSettings} from "@/context/settings-context";

interface ClickData {
  dateTime: string;
  view: string;
  clickType: 'date' | 'dateTime' | 'agendaDate';
}

function EventsContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const {toast} = useToast()
  const {hasPermission} = usePermissions()
  const canCreate = hasPermission('create_events')
  const {settings} = useSettings()

  const [filters, setFilters] = useState<EventFilters>({
    search: '',
    page: 1,
    perPage: 10,
  })
  const {data: eventsData, isLoading: eventsLoading} = useEvents(filters)
  const {data: evetStatisticsData, isLoading: statisticsLoading} = useEventsStatistics()

  const form = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      description: "",
      start: "",
      end: "",
      location: "",
      category: "culto",
      expectedAttendees: 0,
    },
  })

  //Mutations
  const {createEvent, updateEvent, deleteEvent} = useEventsMutations()

  /*const handleCalendarClick = (clickData: ClickData) => {
    if (!canCreate) {
      toast({
        title: "Sin permisos",
        description: "No tienes permisos para crear eventos",
        variant: "destructive",
      });
      return;
    }

    let startDate: Date;
    let endDate: Date;

    try {
      if (clickData.clickType === 'dateTime') {
        // Para clicks en semana/día con Temporal.ZonedDateTime
        const temporalDateTime = Temporal.ZonedDateTime.from(clickData.dateTime);
        const plainDateTime = temporalDateTime.toPlainDateTime();

        // Fecha de inicio
        startDate = new Date(plainDateTime.year, plainDateTime.month - 1, plainDateTime.day,
          plainDateTime.hour, plainDateTime.minute);

        // Fecha de fin (+ 1 hora)
        endDate = new Date(plainDateTime.year, plainDateTime.month - 1, plainDateTime.day,
          plainDateTime.hour + 1, plainDateTime.minute);
      } else {
        // Para clicks en mes/agenda con Temporal.PlainDate
        const temporalDate = Temporal.PlainDate.from(clickData.dateTime);

        // Fecha de inicio (9:00 AM)
        startDate = new Date(temporalDate.year, temporalDate.month - 1, temporalDate.day, 9, 0);

        // Fecha de fin (10:00 AM el mismo día)
        endDate = new Date(temporalDate.year, temporalDate.month - 1, temporalDate.day, 10, 0);
      }
    } catch (error) {
      const fallbackStart = new Date();
      startDate = fallbackStart;
      endDate = new Date(fallbackStart.getTime() + 60 * 60 * 1000); // +1 hora
    }

    const startDateTime = format(startDate, "yyyy-MM-dd'T'HH:mm");
    const endDateTime = format(endDate, "yyyy-MM-dd'T'HH:mm");

    // Resetear formulario y establecer fechas
    setSelectedEvent(null);
    form.reset({
      title: "",
      description: "",
      start: startDateTime,
      end: endDateTime,
      location: "",
      category: "culto",
      expectedAttendees: 0,
    });

    // Abrir modal
    setIsDialogOpen(true);

    // Mostrar toast con la fecha formateada correctamente
    toast({
      title: "Crear nuevo evento",
      description: `Fecha seleccionada: ${format(startDate, "dd/MM/yyyy HH:mm")}`,
    });
  }*/
  const handleCalendarClick = (clickData: ClickData) => {
    if (!canCreate) {
      toast({
        title: "Sin permisos",
        description: "No tienes permisos para crear eventos",
        variant: "destructive",
      });
      return;
    }
    let startDate: Date;
    let endDate: Date;

    try {
      if (clickData.clickType === 'dateTime') {
        const cleanDateString = clickData.dateTime.replace(/\[.*\]$/, '');
        startDate = parseISO(cleanDateString);
        endDate = addHours(startDate, 1);
      } else {
        const baseDate = parseISO(clickData.dateTime);
        startDate = setHours(setMinutes(baseDate, 0), 9);
        endDate = setHours(setMinutes(baseDate, 0), 10);
      }
    } catch (error) {
      console.error('Error parseando fechas:', error);
      startDate = new Date();
      endDate = addHours(startDate, 1);
    }


    const startDateTime = format(startDate, "yyyy-MM-dd'T'HH:mm");
    const endDateTime = format(endDate, "yyyy-MM-dd'T'HH:mm");

    setSelectedEvent(null);
    form.reset({
      title: "",
      description: "",
      start: startDateTime,
      end: endDateTime,
      location: "",
      category: "culto",
      expectedAttendees: 0,
    });

    // Abrir modal
    setIsDialogOpen(true);

    // Mostrar toast con la fecha formateada correctamente
    toast({
      title: "Crear nuevo evento",
      description: `Fecha seleccionada: ${format(startDate, "dd/MM/yyyy HH:mm")}`,
    });
  }


  // Función para manejar el envío del formulario
  const onSubmit = async (data: EventFormData) => {
    try {
      setLoading(true)
      if (!selectedEvent) {
        await createEvent.mutateAsync(data as EventCreateData)
      } else {
        await updateEvent.mutateAsync({
          id: selectedEvent.id,
          ...data,
        })
      }

      setIsDialogOpen(false)
      setSelectedEvent(null)
      form.reset()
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
      start: format(event.start, "yyyy-MM-dd'T'HH:mm"),
      end: format(event.end, "yyyy-MM-dd'T'HH:mm"),
      location: event.location,
      category: event.category,
      status: event.status,
      expectedAttendees: event.expectedAttendees || 0,
      churchId: event.churchId
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (eventId: number | string) => {
    await deleteEvent.mutateAsync(eventId as string)
  }

  const {setBreadcrumbs} = useBreadcrumbs()
  useEffect(() => {
    setBreadcrumbs([{
      label: "Eventos",
    }])
  }, []);

  const events = useMemo(() => eventsData?.data || [], [eventsData])
  const pagination = useMemo(() => ({
    page: eventsData?.page || 1,
    pageSize: eventsData?.perPage || 10,
    total: eventsData?.total || 0,
  }), [eventsData])

  const isLoading = eventsLoading || statisticsLoading

  const columns: ColumnDef<Event>[] = [
    {
      accessorKey: 'title',
      header: 'Titulo',
      cell: ({row}) => {
        return (
          <div className="flex items-center space-x-2">
            <div className="font-medium">{row.getValue('title')}</div>
          </div>
        )
      }
    },
    {
      accessorKey: 'description',
      header: 'Description',
      cell: ({row}) => {
        return (
          <span className="flex items-center space-x-2">
            {row.getValue('description')}
          </span>
        )
      }
    },
    {
      accessorKey: 'start',
      header: 'Inicio',
      cell: ({row}) => {
        return (
          <span>{formatDateTime(row.getValue('start'))}</span>
        )
      }
    },
    {
      accessorKey: 'end',
      header: 'Final',
      cell: ({row}) => {
        return (
          <span>{formatDateTime(row.getValue('end'))}</span>
        )
      }
    },
    {
      accessorKey: 'location',
      header: 'Ubicación',
      cell: ({row}) => {
        return (
          <div className="flex gap-1 items-center">
            <MapPin size={15}/>
            {row.getValue('location')}</div>
        )
      }
    },
    {
      accessorKey: 'category',
      header: "Categoria",
      cell: ({row}) => {
        const event = row.original
        return (
          <div>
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
          </div>
        )
      }
    },
    {
      accessorKey: 'status',
      header: 'Estados',
      cell: ({row}) => {
        const {status} = row.original
        return (
          <div>
            <Badge variant={status === "programado" ? "default" : "secondary"}>{status}</Badge>
          </div>
        )
      }
    },
    {
      accessorKey: 'expectedAttendees',
      header: 'Asistentes esperados',
      cell: ({row}) => {
        return (
          <div className="flex items-center">
            <Users className="mr-1 h-3 w-3"/>
            {row.getValue('expectedAttendees')}
          </div>
        )
      }
    }
  ]

  const handleFilterChange = (key: keyof EventFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
      page: 1
    }))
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
                          <FormLabel>Título del evento*</FormLabel>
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
                      <Label htmlFor="date">Fecha y hora de inicio*</Label>
                      <Input
                        id="start"
                        type="datetime-local"
                        {...form.register("start")}
                        className={form.formState.errors.start ? "border-red-500" : ""}
                      />
                      {form.formState.errors.start && (
                        <p className="text-sm text-red-500">{form.formState.errors.start.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="time">Fecha y Hora de finalización*</Label>
                      <Input
                        id="end"
                        type="datetime-local"
                        {...form.register("end")}
                        className={form.formState.errors.end ? "border-red-500" : ""}
                      />
                      {form.formState.errors.end && (
                        <p className="text-sm text-red-500">{form.formState.errors.end.message}</p>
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
      {/* Estadísticas de eventos */}
      <Statistics statistics={evetStatisticsData?.data}/>

      <Schedule
        events={events}
        settings={settings}
        updateEventMutation={updateEvent}
        onDateTimeClick={handleCalendarClick}
      />

      <div className="">
        {/* Lista de eventos */}
        <Card className="md:col-span-2">
          <CardHeader className="flex-row justify-between">
            <div className="flex flex-col space-y-1.5">
              <CardTitle>Próximos Eventos</CardTitle>
              <CardDescription>Lista de eventos programados</CardDescription>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <DataTable
                columns={columns}
                data={events}
                loading={isLoading}
                onEdit={handleEdit}
                onDelete={handleDelete}
                pagination={{
                  page: pagination.page,
                  pageSize: pagination.pageSize,
                  total: pagination.total,
                  onPageChange: (page) => handleFilterChange('page', page),
                  onPageSizeChange: (pageSize) => handleFilterChange('perPage', pageSize),
                }}
                showConfirmOnDelete={true}
              />
            </div>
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