'use client'

import { useMemo, useState } from "react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription, DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Plus } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { DAYS_OF_WEEK, handleGenericFilterChange } from "@/lib/utils";
import { DataTable, DataTableFilter } from "@/components/data-table";
import type { ColumnDef } from "@tanstack/react-table";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { serviceSchema, ServiceFormData } from "@/modules/services/validations";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Filters, Service } from "@/modules/services/types";
import { useServices } from "../hooks/useServicesQueries";
import { useServicesMutations } from "../hooks/useServicesMutations";


export default function ServicesContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selected, setSelected] = useState<Service | null>(null)
  const [dayFilter, setDayFilter] = useState<string>('all')

  const { hasPermission } = usePermissions()
  const canEdit = hasPermission('edit_services')
  const canDelete = hasPermission('delete_services')


  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    page: 1,
    perPage: 10,
  })

  const { data, isLoading, refetch } = useServices(filtersData)
  const services = useMemo(() => data?.data || [], [data])
  const pagination = useMemo(() => ({
    page: data?.page || 1,
    pageSize: data?.perPage || 10,
    total: data?.total || 0,
  }), [data])

  const { create, update, destroy, isLoading: isMutationLoading } = useServicesMutations()
  const columns: ColumnDef<Service>[] = [
    {
      accessorKey: 'name',
      header: 'Nombre del Servicio',
    },
    {
      accessorKey: 'description',
      header: 'Descripción',
      cell: ({ row }) => {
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
      cell: ({ row }) => {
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
      cell: ({ row }) => {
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
      cell: ({ row }) => {
        const { church } = row.original
        return (
          <div className="flex gap-2 items-center">
            <span className="w-3 h-3 rounded-full" style={{ backgroundColor: church?.color }} />
            <span>{church.name}</span>
          </div>
        )
      }
    },
    {
      accessorKey: 'metadata',
      header: 'Metadatos',
      cell: ({ row }) => {
        const { createdAt, updatedAt } = row.original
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
      onChange: (value) => {
        handleGenericFilterChange('day', value === 'all' ? undefined : Number(value), setFiltersData)
      },
      value: dayFilter,
      options: [
        { label: 'Todos', value: 'all' },
        ...DAYS_OF_WEEK.map(day => ({ label: day.label, value: day.value.toString() })),
      ],
    }
  ]


  const form = useForm({
    resolver: zodResolver(serviceSchema),
  })

  const onSubmit = async (data: ServiceFormData) => {
    if (!selected) {
      create.mutateAsync(data)
    } else {
      update.mutateAsync({ id: selected.id, ...data })
    }
    setIsDialogOpen(false)
    form.reset()
    setSelected(null)
  }

  const handleEdit = (service: Service) => {
    setSelected(service)
    setIsDialogOpen(true)
    form.reset({
      name: service.name,
      description: service.description || "",
      day: service.day,
      churchId: service.churchId,
      time: service.time,
      expectedAttendees: service.expectedAttendees || 0
    })
  }


  const handleDelete = async (id: string | number) => {
    destroy.mutateAsync(id)
  }


  return (
    <DataTable
      columns={columns}
      data={services}
      searchKey="name"
      searchPlaceholder="Buscar por nombre del gasto..."
      filters={filters}
      loading={isLoading || isMutationLoading}
      onEdit={canEdit ? handleEdit : undefined}
      onDelete={canDelete ? handleDelete : undefined}
      onRefresh={refetch}
      pagination={{
        ...pagination,
        onPageChange: (page) => {
          handleGenericFilterChange('page', page, setFiltersData)
        },
        onPageSizeChange: (pageSize) => {
          handleGenericFilterChange('perPage', pageSize, setFiltersData)
        }
      }}
      onChangeChurch={(churchId) => {
        handleGenericFilterChange('churchId', churchId, setFiltersData)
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
                <Plus className="mr-2 h-4 w-4" />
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
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre del Servicio</FormLabel>
                          <FormControl>
                            <Input placeholder="Nombre" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div>
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descripción</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Agrega una descripción detallada del gasto."
                              className="resize-none"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="day"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Día</FormLabel>
                          <Select onValueChange={(value) => field.onChange(Number(value))} defaultValue={field.value?.toString()}>
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Selectcione un dia" />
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
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="time"
                      render={({ field }) => (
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
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div>
                    <FormField
                      control={form.control}
                      name="expectedAttendees"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Asistentes esperados</FormLabel>
                          <Input placeholder="Asistentes esperados"
                            value={field.value || 0}
                            type="number"
                            onChange={(e) => field.onChange(parseInt(e.target.value))}
                          />
                          <FormControl>
                          </FormControl>
                          <FormMessage />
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
  )
}