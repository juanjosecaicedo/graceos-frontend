"use client"

import {useBreadcrumbs} from "@/context/BreadcrumbContext";
import {useEffect, useState} from "react";
import {PermissionGuard, usePermissions} from "@/components/auth/permission-guard";
import {Button} from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription, DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import {Plus} from "lucide-react";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {Input} from "@/components/ui/input";
import {DAYS_OF_WEEK} from "@/lib/utils";
import {DataTable, DataTableFilter} from "@/components/data-table";
import {useToast} from "@/hooks/use-toast";
import type {ColumnDef} from "@tanstack/react-table";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {ServiceFormData, serviceSchema} from "@/lib/validations";
import {Textarea} from "@/components/ui/textarea";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {apiClient} from "@/lib/api-client";
import {Badge} from "@/components/ui/badge";

interface Service {
  id: number
  name: string
  description: string
  time: string
  day: number
  churchId: number
  church: {
    name: string
    type: string
    color: string
  }
  expectedAttendees: number
  createdAt: string
  updatedAt: string
}

function ServiceContent() {
  const {setBreadcrumbs} = useBreadcrumbs()
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [services, setServices] = useState<Service[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [selected, setSelected] = useState<Service | null>(null)
  const [dayFilter, setDayFilter] = useState<string>('all')

  const {hasPermission} = usePermissions()
  const canEdit = hasPermission('edit_services')
  const canDelete = hasPermission('delete_services')

  const {toast} = useToast()
  const columns: ColumnDef<Service>[] = [
    {
      accessorKey: 'name',
      header: 'Nombre del Servicio',
    },
    {
      accessorKey: 'description',
      header: 'Descripción',
      cell: ({row}) => {
        return (
          <p className="text-sm text-gray-500">
            {row.original.description}
          </p>
        )
      }
    },
    {
      accessorKey: 'day',
      header: 'Día',
      cell: ({row}) => {
        return (
          <Badge variant="outline">
            {DAYS_OF_WEEK.find(day => day.value === row.original.day)?.label}
          </Badge>
        )
      }
    },
    {
      accessorKey: 'time',
      header: 'Hora',
      cell: ({row}) => {
        return (
          <span className="text-sm text-gray-500">
            {row.original.time}
          </span>
        )
      }
    },
    {
      accessorKey: "church",
      header: "Iglesia",
      cell: ({row}) => {
        const {church} = row.original
        return (
          <div className="flex gap-2 items-center">
            <span className="w-3 h-3 rounded-full" style={{backgroundColor: church?.color}}/>
            <span>{church.name}</span>
          </div>
        )
      }
    },
    {
      accessorKey: 'metadata',
      header: 'Metadatos',
      cell: ({row}) => {
        const {createdAt, updatedAt} = row.original
        return (
          <div className="text-xs text-gray-500">
            <div>Creado: {new Date(createdAt).toLocaleDateString('es-ES')}</div>
            <div>Actualizado: {new Date(updatedAt).toLocaleDateString('es-ES')}</div>
          </div>
        )
      }
    }
  ]

  const filters: DataTableFilter[] = [
    {
      key: 'day',
      label: 'Día',
      onChange: setDayFilter,
      value: dayFilter,
      options: [
        {label: 'Todos', value: 'all'},
        ...DAYS_OF_WEEK.map(day => ({label: day.label, value: day.value.toString()})),
      ],
    }
  ]


  const fetchServices = async () => {
    try {
      setLoading(true)
      const params: Record<string, string> = {}
      if (searchTerm) params.search = searchTerm
      if (currentPage) params.page = currentPage.toString()
      if (pageSize) params.perPage = pageSize.toString()
      if (dayFilter !== "all") params.day = dayFilter

      const response = await apiClient.services.getAll(params)
      console.log(response)
      setServices(Array.isArray(response.data) ? response.data : [])
      setCurrentPage(response.page)
      setTotal(response.total)

    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al obtener los servicios',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }


  const form = useForm({
    resolver: zodResolver(serviceSchema),
  })

  const onSubmit = async (data: ServiceFormData) => {
    try {
      setLoading(true)
      if (!selected) {
        await apiClient.services.create(data)
      } else {
        await apiClient.services.update(selected.id, data)
      }
      await fetchServices()
      setIsDialogOpen(false)
    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al crear el servicio',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    setBreadcrumbs([{
      label: "Servicios",
    }])
  }, []);

  useEffect(() => {
    fetchServices()
  }, [pageSize, currentPage, searchTerm, dayFilter]);

  const handleEdit = (service: Service) => {
    setSelected(service)
    setIsDialogOpen(true)
    form.reset({
      name: service.name,
      description: service.description || "",
      day: service.day ? service.day.toString() : "",
      churchId: service.churchId,
      time: service.time,
      expectedAttendees: service.expectedAttendees || 0
    })
  }


  const handleDelete = async (id: string | number) => {
    try {
      setLoading(true)
      await apiClient.services.delete(id)
      await fetchServices()
    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al eliminar el servicio',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Servicios o Cultos</h1>
          <p className="text-muted-foreground">Gestión la programación de los servicios de la iglesia</p>
        </div>
      </div>
      <DataTable
        columns={columns}
        data={services}
        searchKey="name"
        searchPlaceholder="Buscar por nombre del gasto..."
        filters={filters}
        loading={loading}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRefresh={fetchServices}
        pagination={{
          page: currentPage,
          pageSize: pageSize,
          total: total,
          onPageChange: setCurrentPage,
          onPageSizeChange: (pageSize) => setPageSize(pageSize),
        }}
        toolbar={
          <PermissionGuard permissions={["create_expenses"]}>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setSelected(null)
                    form.reset({})
                  }}
                >
                  <Plus className="mr-2 h-4 w-4"/>
                  Nuevo Servicio
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{selected ? "Editar Servicio" : "Crear Nuevo Servicio"}</DialogTitle>
                  <DialogDescription>
                    {selected
                      ? "Actualiza los datos del servicio seleccionado."
                      : "Ingresa los datos del nuevo servicio."}
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
                    <div className="">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({field}) => (
                          <FormItem>
                            <FormLabel>Nombre del Servicio</FormLabel>
                            <FormControl>
                              <Input placeholder="Nombre" {...field} />
                            </FormControl>
                            <FormMessage/>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div>
                      <FormField
                        control={form.control}
                        name="description"
                        render={({field}) => (
                          <FormItem>
                            <FormLabel>Descripción</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Agrega una descripción detallada del gasto."
                                className="resize-none"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage/>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="day"
                        render={({field}) => (
                          <FormItem>
                            <FormLabel>Día</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value?.toString()}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Selectcione un dia"/>
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {DAYS_OF_WEEK.map((day, index) => (
                                  <SelectItem key={index} value={day.value?.toString()}>
                                    {day.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage/>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="time"
                        render={({field}) => (
                          <FormItem>
                            <FormLabel>Hora*</FormLabel>
                            <FormControl>
                              <Input
                                type="time"
                                step="1"

                                className="bg-background appearance-none [&::-webkit-calendar-picker-indicator]:hidden [&::-webkit-calendar-picker-indicator]:appearance-none"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage/>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div>
                      <FormField
                        control={form.control}
                        name="expectedAttendees"
                        render={({field}) => (
                          <FormItem>
                            <FormLabel>Asistentes esperados</FormLabel>
                            <Input placeholder="Asistentes esperados"
                                   value={field.value || 0}
                                   type="number"
                                   onChange={(e) => field.onChange(parseInt(e.target.value))}
                            />
                            <FormControl>
                            </FormControl>
                            <FormMessage/>
                          </FormItem>
                        )}
                      />
                    </div>

                    <DialogFooter className="mt-5">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancelar
                      </Button>
                      <Button type="submit" className="ml-2" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting
                          ? "Guardando..."
                          : selected
                            ? "Actualizar Servicio"
                            : "Crear Servicio"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </PermissionGuard>
        }
        enableSelection={false}
        enableSorting={true}
        emptyMessage="No se encontraron servicios."
        showConfirmOnDelete={true}
      />
    </div>
  )
}

export default function ServicesPage() {
  return (
    <PermissionGuard permissions={['view_services']}>
      <ServiceContent/>
    </PermissionGuard>
  )
}