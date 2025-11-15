"use client"

import {useEffect, useState} from "react"
import {Button} from "@/components/ui/button"
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card"
import {Input} from "@/components/ui/input"
import {Textarea} from "@/components/ui/textarea"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {Badge} from "@/components/ui/badge"
import {Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger} from "@/components/ui/dialog"
import {
  Building,
  Plus,
  MapPin,
  Users,
  Phone,
  CalendarIcon, ChurchIcon, SettingsIcon,
} from "lucide-react"
import {ChurchInput, churchSchema} from "@/lib/validations"
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import type {ColumnDef} from "@tanstack/react-table";
import {DataTable, DataTableFilter} from "@/components/data-table";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {PermissionGuard, usePermissions} from "@/components/auth/permission-guard";
import {useToast} from "@/hooks/use-toast";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {cn} from "@/lib/utils";
import {format} from "date-fns";
import {Calendar} from "@/components/ui/calendar";
import MemberField from "@/components/forms/MemberField";
import ChurchField from "@/components/forms/ChurchField";
import {useBreadcrumbs} from "@/context/BreadcrumbContext";
import {Church, Statistics} from "@/modules/churches/types";
import DialogConfig from "@/modules/churches/components/DialogConfig";

export default function ChurchesPage() {
  const [churches, setChurches] = useState<Church[]>([])

  const [filterType, setFilterType] = useState("all")
  const [filterStatus, setFilterStatus] = useState("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedChurch, setSelectedChurch] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [pageSize, setPageSize] = useState<number>(10)

  const [statistics, setStatistics] = useState<Statistics>()

  const {hasPermission} = usePermissions()
  const {toast} = useToast()

  const form = useForm({
    resolver: zodResolver(churchSchema),
    defaultValues: {
      name: "",
      type: "iglesia",
      address: "",
      city: "",
      state: "",
      phone: "",
      email: "",
      foundationDate: new Date(),
      status: "activa",
      responsibleId: 0,
      assistantId: 0,
      parentChurchId: 0,
      notes: "",
    }
  })

  const fetchChurches = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        perPage: pageSize.toString(),
        page: currentPage.toString(),
        ...(filterType !== "all" && {type: filterType}),
        ...(filterStatus !== "all" && {status: filterStatus}),
      })

      const response = await fetch(`/api/churches?${params}`, {
        method: 'GET'
      })
      if (!response.ok) {
        throw new Error('Error al obtener las iglesias')
      }
      const json = await response.json()
      if (json.error) {
        throw new Error(json.details)
      }
      setChurches(json.data || [])
      setTotalPages(json.total)

    } catch (e) {
      toast({
        title: "Error al obtener las iglesias",
        description: e instanceof Error ? e.message : "Error desconocido",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
      setSelectedChurch(null)
    }
  }

  const fetchStatistics = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/churches/statistics", {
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

  const onSubmit = async (data: ChurchInput) => {

    try {
      setLoading(true)
      if (!selectedChurch) {
        const response = await fetch('/api/churches', {
          method: 'POST',
          body: JSON.stringify(data),
        })

        const json = await response.json()
        if (json.error) {
          throw new Error(json.details)
        }
      } else {
        const response = await fetch(`/api/churches/${selectedChurch.id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        })
        if (!response.ok) {
          throw new Error('Error al actualizar')
        }

        const json = await response.json()
        if (json.error) {
          throw new Error(json.error)
        }
      }

      toast({
        title: "Éxito",
        description: "Iglesia/Célula guardada con éxito."
      })

      form.reset()
      setSelectedChurch(null)
      setIsDialogOpen(false)
      await fetchChurches()
      await fetchStatistics()
    } catch (e) {

    } finally {
      setLoading(false)
    }
  }

  const getTypeLabel = (type: string) => {
    const types = {
      iglesia: "Iglesia",
      iglesia_hija: "Programado",
      celula: "Célula",
      punto_predicacion: "Punto de predicación",
      campo_misionero: "Campo misionero"
    }
    return types[type as keyof typeof types] || types.iglesia
  }


  const columns: ColumnDef<Church>[] = [
    {
      accessorKey: "name",
      header: "Nombre",
      cell: ({row}) => {
        const {name, foundationDate} = row.original
        return (
          <div>
            <div className="font-semibold">{name}</div>
            <div className="text-sm text-muted-foreground">
              Fundada: {new Date(foundationDate).toLocaleDateString()}
            </div>
          </div>
        )
      }
    },
    {
      accessorKey: "type",
      header: "Tipo",
      cell: ({row}) => {
        const {type} = row.original
        const getTypeBadgeVariant = (type: string) => {
          return type === "iglesia_hija" ? "default" : "outline"
        }

        return (
          <Badge variant={getTypeBadgeVariant(type)}>
            {getTypeLabel(type)}
          </Badge>
        )
      }
    },
    {
      accessorKey: "location",
      header: "Ubicación",
      cell: ({row}) => {
        const {address, city, state} = row.original
        return (
          <div className="flex items-center gap-1">
            <MapPin className="h-3 w-3 text-muted-foreground"/>
            <div>
              <div className="text-sm">{city}</div>
              <div className="text-xs text-muted-foreground">{address}</div>
              <div className="text-xs text-muted-foreground">{state}</div>
            </div>
          </div>
        )
      }
    },
    {
      accessorKey: "phone",
      header: "Teléfono",
      cell: ({row}) => {
        const {phone} = row.original
        return (
          <div className="flex items-center gap-1">
            <Phone className="h-3 w-3 text-muted-foreground"/>
            <span>{phone}</span>
          </div>
        )
      }
    },
    {
      accessorKey: "responsible",
      header: "Responsables",
      cell: ({row}) => {
        const {assistant, responsible} = row.original
        return (
          <>
            <div className="font-medium">{responsible ? responsible : 'No tiene'}</div>
            <div className="text-sm text-muted-foreground">Asist: {assistant ? assistant : 'No tiene'}</div>
          </>
        )
      }
    },
    {
      accessorKey: "parentChurch",
      header: "Iglesia Padre",
      cell: ({row}) => {
        const {parentChurch} = row.original
        return parentChurch ? (
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-full" style={{backgroundColor: parentChurch.color}}/>
            <ChurchIcon className="h-3 w-3 text-muted-foreground"/>
            <span className="font-medium">{parentChurch.name}</span>
          </div>
        ) : (
          <span className="text-sm">No tiene</span>
        )
      }
    },
    {
      accessorKey: "status",
      header: "Estado",
      cell: ({row}) => {
        const getStatusBadgeVariant = (status: string) => {
          switch (status) {
            case "activa":
              return "default"
            case "en_desarrollo":
              return "secondary"
            case "inactiva":
              return "destructive"
            default:
              return "outline"
          }
        }
        return (
          <Badge variant={getStatusBadgeVariant(row.original.status)}>
            {row.original.status === "activa"
              ? "Activa"
              : row.original.status === "en_desarrollo"
                ? "En Desarrollo"
                : "Inactiva"}
          </Badge>
        )
      }
    }
  ]

  const filters: DataTableFilter[] = [
    {
      key: "status",
      label: "Estado",
      value: filterStatus,
      onChange: setFilterStatus,
      options: [
        {label: "Todos los estados", value: "all"},
        {label: "Activa", value: "activa"},
        {label: "En Desarrollo", value: "en_desarrollo"},
      ]
    },
    {
      key: "type",
      label: "Tipo",
      value: filterType,
      onChange: setFilterType,
      options: [
        {label: "Todos los tipos", value: "all"},
        {label: "Iglesia", value: "iglesia"},
        {label: "Célula", value: "celula"},
        {label: "Iglesia Hija", value: "iglesia_hija"},
        {label: "Punto de predicación", value: "punto_predicacion"},
        {label: "Campo misionero", value: "campo_misionero"}
      ]
    }
  ]

  const handleEdit = (church: Church) => {
    setSelectedChurch(church)
    form.reset({
      name: church.name,
      type: church.type,
      address: church.address,
      city: church.city,
      state: church.state,
      phone: church.phone,
      email: church.email,
      foundationDate: new Date(church.foundationDate),
      status: church.status,
      responsibleId: church.responsibleId,
      assistantId: church.assistantId || 0,
      parentChurchId: church.parentChurchId || 0,
      notes: church.notes,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: number | string) => {
  }


  const handleReset = () => {
    form.reset({
      name: "",
      type: "iglesia",
      address: "",
      city: "",
      state: "",
      phone: "",
      email: "",
      foundationDate: new Date(),
      status: "activa",
      responsibleId: 0,
      assistantId: 0,
      notes: "",
    })
  }

  // Obtener color del badge según el estado
  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "activa":
        return "default"
      case "en_desarrollo":
        return "secondary"
      case "inactiva":
        return "destructive"
      default:
        return "outline"
    }
  }

  useEffect(() => {
    fetchChurches()
  }, [currentPage, pageSize, filterType, filterStatus])

  useEffect(() => {
    fetchStatistics()
  }, [])
  // Obtener color del badge según el tipo

  const {setBreadcrumbs} = useBreadcrumbs()
  useEffect(() => {
    setBreadcrumbs([{
      label: "Iglesias y Células",
    }])
  }, []);

  const [showDialogConfig, setShowDialogConfig] = useState(false)
  const [churchDialog, setChurchDialog] = useState<Church | null>(null)

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Iglesias y Células</h2>
          <p className="text-muted-foreground">Gestiona la red de iglesias hijas y células</p>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="hidden">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Iglesias</CardTitle>
              <Building className="h-4 w-4 text-muted-foreground"/>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics?.totalChurches}</div>
              <p className="text-xs text-muted-foreground">
                {statistics?.activeChurches} activas
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Células</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground"/>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics?.totalCells}</div>
              <p className="text-xs text-muted-foreground">
                {statistics?.activeCells} activas
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Miembros</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground"/>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics?.totalMembers}</div>
              <p className="text-xs text-muted-foreground">En toda la red</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">En Desarrollo</CardTitle>
              <CalendarIcon className="h-4 w-4 text-muted-foreground"/>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{statistics?.inDevelopment}</div>
              <p className="text-xs text-muted-foreground">Necesitan atención</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={churches}
        filters={filters}
        searchKey="name"
        searchPlaceholder="Buscar por nombre..."
        loading={loading}
        onEdit={hasPermission('edit_churches') ? handleEdit : undefined}
        onDelete={hasPermission('delete_churches') ? handleDelete : undefined}
        onRefresh={fetchChurches}
        pagination={{
          page: currentPage,
          pageSize: pageSize,
          total: totalPages,
          onPageChange: setCurrentPage,
          onPageSizeChange: (pageSize) => setPageSize(pageSize),
        }}
        actions={(row) => (
          <>
            <Button
              variant="ghost"
              size="sm"
              aria-label="Configurar"
              title={`Configurar ${row.name}`}
              onClick={() => {
                setShowDialogConfig(true)
                setChurchDialog(row)
              }}
            >
              <SettingsIcon/>
            </Button>
          </>
        )}

        toolbar={
          <PermissionGuard permissions={["create_inventory"]}>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => {
                  setSelectedChurch(null)
                  handleReset()
                }}>
                  <Plus className="mr-2 h-4 w-4"/>
                  Nueva Iglesia/Célula
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{selectedChurch ? "Editar" : "Nueva"} Iglesia/Célula</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <FormField
                            control={form.control}
                            name="name"
                            render={({field}) => (
                              <FormItem>
                                <FormLabel>Nombre *</FormLabel>
                                <FormControl>
                                  <Input placeholder="Nombre de la iglesia o célula" {...field} />
                                </FormControl>
                                <FormMessage/>
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="space-y-2">
                          <FormField
                            control={form.control}
                            name="type"
                            render={({field}) => (
                              <FormItem>
                                <FormLabel>Tipo *</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value ?? ''}>
                                  <FormControl>
                                    <SelectTrigger className="w-full">
                                      <SelectValue placeholder="Seleccionar tipo"/>
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="iglesia">Iglesia</SelectItem>
                                    <SelectItem value="iglesia_hija">Iglesia Hija</SelectItem>
                                    <SelectItem value="celula">Célula</SelectItem>
                                    <SelectItem value="punto_predicacion">Punto de predicación</SelectItem>
                                    <SelectItem value="campo_misionero">Campo misionero</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage/>
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <FormField
                          control={form.control}
                          name="address"
                          render={({field}) => (
                            <FormItem>
                              <FormLabel>Dirección *</FormLabel>
                              <FormControl>
                                <Input placeholder="Dirección completa" {...field} />
                              </FormControl>
                              <FormMessage/>
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <FormField
                            control={form.control}
                            name="city"
                            render={({field}) => (
                              <FormItem>
                                <FormLabel>Ciudad *</FormLabel>
                                <FormControl>
                                  <Input placeholder="Ciudad" {...field} />
                                </FormControl>
                                <FormMessage/>
                              </FormItem>
                            )}
                          />

                        </div>
                        <div className="space-y-2">
                          <FormField
                            control={form.control}
                            name="state"
                            render={({field}) => (
                              <FormItem>
                                <FormLabel>Estado/Provincia</FormLabel>
                                <FormControl>
                                  <Input placeholder="Estado/Provincia" {...field} />
                                </FormControl>
                                <FormMessage/>
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <FormField
                            control={form.control}
                            name="phone"
                            render={({field}) => (
                              <FormItem>
                                <FormLabel>Teléfono</FormLabel>
                                <FormControl>
                                  <Input type="tel" placeholder="+1234567890" {...field} />
                                </FormControl>
                                <FormMessage/>
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="space-y-2">
                          <FormField
                            control={form.control}
                            name="email"
                            render={({field}) => (
                              <FormItem>
                                <FormLabel>Email</FormLabel>
                                <FormControl>
                                  <Input type="email" placeholder="correo@iglesia.com" {...field} />
                                </FormControl>
                                <FormMessage/>
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="mt-2">
                          <FormField
                            control={form.control}
                            name="foundationDate"
                            render={({field}) => (
                              <FormItem className="flex flex-col">
                                <FormLabel>Fecha de Fundación *</FormLabel>
                                <Popover>
                                  <PopoverTrigger asChild>
                                    <FormControl>
                                      <Button
                                        variant={"outline"}
                                        className={cn(
                                          "w-[240px] pl-3 text-left font-normal",
                                          !field.value && "text-muted-foreground"
                                        )}
                                      >
                                        {field.value ? (
                                          format(field.value, "yyy-MM-dd")
                                        ) : (
                                          <span>Fecha de Fundación *</span>
                                        )}
                                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50"/>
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
                                <FormMessage/>
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="space-y-2">
                          <FormField
                            control={form.control}
                            name="status"
                            render={({field}) => (
                              <FormItem>
                                <FormLabel>Estado *</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value ?? ''}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Seleccionar estado"/>
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="activa">Activa</SelectItem>
                                    <SelectItem value="en_desarrollo">En Desarrollo</SelectItem>
                                    <SelectItem value="inactiva">Inactiva</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage/>
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="mt-3">
                          <MemberField form={form} name="responsibleId" label="Responsable *"
                                       placeholder="Seleccionar responsable"/>
                        </div>
                        <div className="mt-3">
                          <MemberField form={form} name="assistantId" label="Asistente *"
                                       placeholder="Seleccionar asistente"/>
                        </div>
                      </div>
                      <div>
                        <ChurchField form={form} name="parentChurchId" label="Iglesia Padre" inChurch={true}/>
                      </div>

                      <div className="space-y-2">
                        <FormField
                          control={form.control}
                          name="notes"
                          render={({field}) => (
                            <FormItem>
                              <FormLabel>Notas</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Notas adicionales..."
                                  className="resize-none"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage/>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancelar
                      </Button>
                      <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting ? "Guardando..." : selectedChurch ? "Actualizar Iglesia/Célula" : "Agregar Iglesia/Célula"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </PermissionGuard>
        }
        showConfirmOnDelete={true}
        enableSelection={false}
        enableSorting={true}
      />

      {/* Dialogo de configuración */}
      <DialogConfig
        showDialog={showDialogConfig}
        setShowDialogAction={setShowDialogConfig}
        church={churchDialog}
      />

    </div>
  )
}
