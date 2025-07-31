"use client"

import React, {useState, useEffect} from "react"

import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from "@/components/ui/dropdown-menu"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {Badge} from "@/components/ui/badge"
import {Card, CardContent, CardHeader, CardTitle} from "@/components/ui/card"
import {Textarea} from "@/components/ui/textarea"
import {
  Plus,
  Search,
  Package,
  MapPin,
  DollarSign,
  Download,
  FileSpreadsheet,
  ChevronsUpDown, Check, CalendarIcon,
} from "lucide-react"
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {InventoryFormData, inventorySchema} from "@/lib/validations";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {cn, formatPrice} from "@/lib/utils";
import {Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList} from "@/components/ui/command";
import {Calendar} from "@/components/ui/calendar";
import {format} from "date-fns";
import type {ColumnDef} from "@tanstack/react-table";
import {useToast} from "@/hooks/use-toast";
import {DataTable, type DataTableFilter} from "@/components/data-table";
import {PermissionGuard, usePermissions} from "@/components/auth/permission-guard";


// Tipos para el inventario
interface InventoryItem {
  id: string
  name: string
  description: string
  code: string
  category: string
  subcategory: string
  condition: "nuevo" | "bueno" | "usado" | "reparado" | "dañado" | "fuera_servicio"
  location: string
  acquisitionValue: number
  acquisitionDate: string
  responsible: string
  responsibleId: number
  notes?: string
  createdAt: string
  updatedAt: string
}


const categories = [
  {value: "mobiliario", label: "Mobiliario"},
  {value: "equipos_sonido", label: "Equipos de Sonido"},
  {value: "instrumentos", label: "Instrumentos Musicales"},
  {value: "tecnologia", label: "Tecnología"},
  {value: "decoracion", label: "Decoración"},
  {value: "limpieza", label: "Limpieza"},
  {value: "oficina", label: "Oficina"},
  {value: "cocina", label: "Cocina"},
]

const locations = [
  {value: "santuario", label: "Santuario"},
  {value: "plataforma", label: "Plataforma"},
  {value: "salon_principal", label: "Salón Principal"},
  {value: "oficina_pastoral", label: "Oficina Pastoral"},
  {value: "salon_jovenes", label: "Salón de Jóvenes"},
  {value: "cocina", label: "Cocina"},
  {value: "almacen", label: "Almacén"},
  {value: "entrada", label: "Entrada"},
]

const conditions = [
  {value: "nuevo", label: "Nuevo", color: "bg-green-100 text-green-800"},
  {value: "bueno", label: "Bueno", color: "bg-blue-100 text-blue-800"},
  {value: "regular", label: "Regular", color: "bg-yellow-100 text-yellow-800"},
  {value: "malo", label: "Malo", color: "bg-orange-100 text-orange-800"},
  {value: "fuera_servicio", label: "Fuera de Servicio", color: "bg-red-100 text-red-800"},
]

interface Member {
  id: number
  firstName: string
  lastName: string
  email: string
  color: string
}

interface Statistics {
  goodConditionCount: number
  needsAttentionCount: number
  totalAssets: number
  totalValue: number
}

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>([])
  const [filteredInventory, setFilteredInventory] = useState<InventoryItem[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedLocation, setSelectedLocation] = useState<string>("all")
  const [selectedCondition, setSelectedCondition] = useState<string>("all")
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedInventory, setSelectedInventory] = useState<InventoryItem | null>(null)
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(false)
  const [statistics, setStatistics] = useState<Statistics>()

  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [pageSize, setPageSize] = useState<number>(10)

  const {hasPermission} = usePermissions()
  const {toast} = useToast()


  // Generar código automático
  const generateCode = (category: string) => {
    const prefix = category.substring(0, 3).toUpperCase()
    const count = inventory.filter((item) => item.category === category).length + 1
    return `${prefix}-${count.toString().padStart(3, "0")}`
  }

  const form = useForm({
    resolver: zodResolver(inventorySchema),
    defaultValues: {
      name: "",
      description: "",
      category: "",
      condition: "nuevo",
      location: "",
      acquisitionValue: "",
      notes: "",
      code: generateCode("mobiliario")
    }
  })

  const columns: ColumnDef<InventoryItem>[] = [
    {
      accessorKey: 'code',
      header: 'Código',
    },
    {
      accessorKey: 'name',
      header: 'Nombre',
      cell: ({row}) => (
        <div>
          <div className="font-medium">{row.original.name}</div>
          <div className="text-sm text-muted-foreground">{row.original.description}</div>
        </div>
      )
    },
    {
      accessorKey: 'category',
      header: 'Categoría',
      cell: ({row}) => (
        <span>{categories.find((c) => c.value === row.original.category)?.label || row.original.category}</span>
      )
    },
    {
      accessorKey: 'condition',
      header: 'Condición',
      cell: ({row}) => (
        <span>
          {getConditionBadge(row.original.condition)}
        </span>
      )
    },
    {
      accessorKey: 'location',
      header: 'Ubicación',
      cell: ({row}) => (
        <div className="flex items-center">
          <MapPin className="mr-1 h-3 w-3"/>
          {locations.find((l) => l.value === row.original.location)?.label || row.original.location}
        </div>
      )
    },
    {
      accessorKey: "responsible",
      header: "Responsable"
    },
    {
      accessorKey: "acquisitionValue",
      header: "Valor de Adquisición",
      cell: ({row}) => (
        <span className="font-semibold">
          {formatPrice(row.original.acquisitionValue)}
        </span>
      )
    },
    {
      accessorKey: "acquisitionDate",
      header: "Fecha de Adquisición",
    },
    {
      accessorKey: "metaData",
      header: "Metadatos",
      cell: ({row}) => (
        <div className="flex flex-col space-y-1">
          <div className="text-sm text-gray-500">Fecha de creación: {row.original.createdAt}</div>
          <div className="text-sm text-gray-500">Fecha de actualización: {row.original.createdAt}</div>
        </div>
      )
    }
  ]

  const filters: DataTableFilter[] = [
    {
      key: "category",
      label: "Categoría",
      value: selectedCategory,
      onChange: setSelectedCategory,
      options: [
        {label: "Todos las categorias", value: "all"},
        ...categories.map((c) => ({label: c.label, value: c.value}))
      ]
    },
    {
      key: "loaction",
      label: "Ubicación",
      value: selectedLocation,
      onChange: setSelectedLocation,
      options: [
        {label: "Todos las ubicaciones", value: "all"},
        ...locations.map((l) => ({label: l.label, value: l.value}))
      ]
    },
    {
      key: "condition",
      label: "Condición",
      value: selectedCondition,
      onChange: setSelectedCondition,
      options: [
        {label: "Todos las condiciones", value: "all"},
        ...conditions.map((c) => ({label: c.label, value: c.value}))
      ]
    }
  ]


  // Filtrar inventario
  useEffect(() => {
    let filtered = inventory

    if (searchTerm) {
      filtered = filtered.filter(
        (item) =>
          item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter((item) => item.category === selectedCategory)
    }

    if (selectedLocation !== "all") {
      filtered = filtered.filter((item) => item.location === selectedLocation)
    }

    if (selectedCondition !== "all") {
      filtered = filtered.filter((item) => item.condition === selectedCondition)
    }

    setFilteredInventory(filtered)
  }, [inventory, searchTerm, selectedCategory, selectedLocation, selectedCondition])

  // Funciones de exportación
  const exportToCSV = () => {
    const headers = [
      "Código",
      "Nombre",
      "Descripción",
      "Categoría",
      "Condición",
      "Ubicación",
      "Valor de Adquisición",
      "Fecha de Adquisición",
      "Responsable",
      "Notas",
    ]

    const csvContent = [
      headers.join(","),
      ...filteredInventory.map((item) =>
        [
          item.code,
          `"${item.name}"`,
          `"${item.description}"`,
          categories.find((c) => c.value === item.category)?.label || item.category,
          conditions.find((c) => c.value === item.condition)?.label || item.condition,
          locations.find((l) => l.value === item.location)?.label || item.location,
          item.acquisitionValue,
          item.acquisitionDate,
          `"${item.responsible}"`,
          `"${item.notes || ""}"`,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], {type: "text/csv;charset=utf-8;"})
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `inventario_${new Date().toISOString().split("T")[0]}.csv`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

  }

  const exportToExcel = () => {
    // Crear datos para Excel
    const excelData = filteredInventory.map((item) => ({
      Código: item.code,
      Nombre: item.name,
      Descripción: item.description,
      Categoría: categories.find((c) => c.value === item.category)?.label || item.category,
      Condición: conditions.find((c) => c.value === item.condition)?.label || item.condition,
      Ubicación: locations.find((l) => l.value === item.location)?.label || item.location,
      "Valor de Adquisición": item.acquisitionValue,
      "Fecha de Adquisición": item.acquisitionDate,
      Responsable: item.responsible,
      Notas: item.notes || "",
    }))

    // Convertir a formato de tabla HTML para Excel
    const htmlTable = `
      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Nombre</th>
            <th>Descripción</th>
            <th>Categoría</th>
            <th>Condición</th>
            <th>Ubicación</th>
            <th>Valor de Adquisición</th>
            <th>Fecha de Adquisición</th>
            <th>Responsable</th>
            <th>Notas</th>
          </tr>
        </thead>
        <tbody>
          ${excelData
      .map(
        (item) => `
            <tr>
              <td>${item.Código}</td>
              <td>${item.Nombre}</td>
              <td>${item.Descripción}</td>
              <td>${item.Categoría}</td>
              <td>${item.Condición}</td>
              <td>${item.Ubicación}</td>
              <td>${item["Valor de Adquisición"]}</td>
              <td>${item["Fecha de Adquisición"]}</td>
              <td>${item.Responsable}</td>
              <td>${item.Notas}</td>
            </tr>
          `,
      )
      .join("")}
        </tbody>
      </table>
    `

    const blob = new Blob([htmlTable], {type: "application/vnd.ms-excel"})
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `inventario_${new Date().toISOString().split("T")[0]}.xls`)
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const fetchMembers = async () => {
    try {
      const response = await fetch('/api/finances/members', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      })

      if (!response.ok) {
        throw new Error('Error al obtener los miembros')
      }

      const data = await response.json()
      setMembers(data.data || [])
    } catch (e) {
      toast({
        title: 'Error al obtener los miembros',
        variant: "destructive"
      })
    } finally {

    }
  }

  const fetchInventory = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams({
        perPage: pageSize.toString(),
        page: currentPage.toString(),
        ...(selectedCategory !== "all" && {category: selectedCategory}),
        ...(selectedCondition !== "all" && {condition: selectedCondition}),
        ...(selectedLocation !== "all" && {location: selectedLocation})
      })

      const response = await fetch(`/api/inventory?${params}`, {
        method: 'GET',
      })
      if (!response.ok) {
        throw new Error('Error al obtener el inventario')
      }

      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }

      setInventory(data.data || [])
      setCurrentPage(data.page || 1)
      setPageSize(data.perPage || 10)
      setTotalPages(data.total || 0)
    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido',
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchStatistics = async () => {
    try {
      setLoading(true)
      const response = await fetch("/api/inventory/statistics", {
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

  const onSubmit = async (data: InventoryFormData) => {
    try {
      if (!selectedInventory) {
        setLoading(true)
        const response = await fetch('/api/inventory', {
          method: 'POST',
          body: JSON.stringify(data),
        })

        const json = await response.json()
        if (json.error) {
          throw new Error(json.error)
        }


      } else {
        const response = await fetch(`/api/inventory/${selectedInventory.id}`, {
          method: 'PUT',
          body: JSON.stringify(data),
        })
        if (!response.ok) {
          throw new Error('Error al actualizar el inventario')
        }

        const json = await response.json()
        if (json.error) {
          throw new Error(json.error)
        }
      }

      form.reset()
      await fetchInventory()
      setIsDialogOpen(false)
      setSelectedInventory(null)
      //TODO obtener las estadisticas
      await fetchStatistics()

    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : 'Error desconocido',
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Manejar edición
  const handleEdit = (item: InventoryItem) => {
    setSelectedInventory(item)
    form.reset({
      name: item.name,
      code: item.code,
      description: item.description,
      category: item.category,
      responsibleId: item.responsibleId,
      condition: item.condition,
      location: item.location,
      acquisitionDate: new Date(item.acquisitionDate),
      acquisitionValue: item.acquisitionValue.toString(),
      notes: item.notes,
    })
    setIsDialogOpen(true)
  }

  // Manejar eliminación
  const handleDelete = async (id: string | number) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/inventory/${id}`, {
        method: 'DELETE',
      })
      if (!response.ok) {
        throw new Error('Error al eliminar el inventario')
      }
      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }
      await fetchInventory()
      await fetchStatistics()
    } catch (e) {
      toast({
        title: "Error",
        description: e instanceof Error ? e.message : 'Error desconocido',
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Obtener color del badge según condición
  const getConditionBadge = (condition: string) => {
    const conditionData = conditions.find((c) => c.value === condition)
    return conditionData ? (
      <Badge className={conditionData.color}>{conditionData.label}</Badge>
    ) : (
      <Badge>{condition}</Badge>
    )
  }

  // Estadísticas
  const totalItems = inventory.length
  const totalValue = inventory.reduce((sum, item) => sum + item.acquisitionValue, 0)
  const itemsByCondition = conditions.map((condition) => ({
    ...condition,
    count: inventory.filter((item) => item.condition === condition.value).length,
  }))

  useEffect(() => {
    fetchMembers()
    fetchStatistics()
  }, []);

  useEffect(() => {
    fetchInventory()
  }, [currentPage, pageSize, selectedCategory, selectedLocation, selectedCondition]);

  const handleReset = () => {
    form.reset({
      name: "",
      description: "",
      category: "",
      condition: "nuevo",
      location: "",
      acquisitionValue: "",
      notes: "",
      code: generateCode("mobiliario"),
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventario</h1>
          <p className="text-muted-foreground">Gestión de activos fijos de la iglesia</p>
        </div>
        <div className="flex items-center space-x-2">
          {/* Botón de exportar */}
          {/*
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4"/>
                Exportar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={exportToCSV}>
                <FileSpreadsheet className="mr-2 h-4 w-4"/>
                Exportar a CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={exportToExcel}>
                <FileSpreadsheet className="mr-2 h-4 w-4"/>
                Exportar a Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
           */}
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Activos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.totalAssets}</div>
            <p className="text-xs text-muted-foreground">Activos registrados</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPrice(statistics?.totalValue || 0)}</div>
            <p className="text-xs text-muted-foreground">Valor de adquisición</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Buen Estado</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{statistics?.goodConditionCount}</div>
            <p className="text-xs text-muted-foreground">Activos en buen estado</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Necesitan Atención</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {statistics?.needsAttentionCount}
            </div>
            <p className="text-xs text-muted-foreground">Requieren mantenimiento</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabla de inventario */}
      <DataTable
        columns={columns}
        data={inventory}
        filters={filters}
        searchKey="name"
        searchPlaceholder="Buscar por nombre..."
        loading={loading}
        onEdit={hasPermission('edit_inventory') ? handleEdit : undefined}
        onDelete={hasPermission('delete_inventory') ? handleDelete : undefined}
        onRefresh={fetchInventory}
        pagination={{
          page: currentPage,
          pageSize: pageSize,
          total: totalPages,
          onPageChange: setCurrentPage,
          onPageSizeChange: (pageSize) => setPageSize(pageSize),
        }}
        toolbar={
          <PermissionGuard permissions={["create_inventory"]}>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button onClick={() => {
                  setSelectedInventory(null)
                  handleReset()
                }}>
                  <Plus className="mr-2 h-4 w-4"/>
                  Agregar Activo
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Agregar Nuevo Activo</DialogTitle>
                  <DialogDescription>
                    Completa la información del nuevo activo para agregarlo al inventario.
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <FormField
                          control={form.control}
                          name="name"
                          render={({field}) => (
                            <FormItem>
                              <FormLabel>Nombre *</FormLabel>
                              <FormControl>
                                <Input  {...field} />
                              </FormControl>
                              <FormMessage/>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="space-y-2">
                        <FormField
                          control={form.control}
                          name="category"
                          render={({field}) => (
                            <FormItem>
                              <FormLabel>Categoría *</FormLabel>
                              <Select onValueChange={(value) => {
                                field.onChange(value)
                                form.setValue('code', generateCode(value))
                              }} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar categoría"/>
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {categories.map((category) => (
                                    <SelectItem key={category.value} value={category.value}>
                                      {category.label}
                                    </SelectItem>
                                  ))}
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
                        name="code"
                        render={({field}) => (
                          <FormItem>
                            <FormLabel>Codigo*</FormLabel>
                            <FormControl>
                              <Input placeholder="" {...field} />
                            </FormControl>
                            <FormMessage/>
                          </FormItem>
                        )}
                      />
                    </div>

                    <div className="space-y-2">
                      <FormField
                        control={form.control}
                        name="description"
                        render={({field}) => (
                          <FormItem>
                            <FormLabel>Descripción</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder=""
                                className="resize-none"
                                {...field}
                              />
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
                          name="condition"
                          render={({field}) => (
                            <FormItem>
                              <FormLabel>Condición *</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar condición"/>
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {conditions.map((condition) => (
                                    <SelectItem key={condition.value} value={condition.value}>
                                      {condition.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage/>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="space-y-2">
                        <FormField
                          control={form.control}
                          name="location"
                          render={({field}) => (
                            <FormItem>
                              <FormLabel>Ubicación *</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Seleccionar ubicación"/>
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {locations.map((location) => (
                                    <SelectItem key={location.value} value={location.value}>
                                      {location.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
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
                          name="acquisitionValue"
                          render={({field}) => (
                            <FormItem>
                              <FormLabel>Valor de Adquisición *</FormLabel>
                              <FormControl>
                                <Input type="number" step="0.01" placeholder="0.00" {...field} />
                              </FormControl>
                              <FormMessage/>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="space-y-2">
                        <FormField
                          control={form.control}
                          name="acquisitionDate"
                          render={({field}) => (
                            <FormItem className="flex flex-col">
                              <FormLabel>Fecha de Adquisición *</FormLabel>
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
                                        <span>Selecionar fecha</span>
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
                    </div>

                    <div className="space-y-2">
                      <FormField
                        control={form.control}
                        name="responsibleId"
                        render={({field}) => (
                          <FormItem className="flex flex-col justify-between">
                            <FormLabel>Responsable</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button
                                    variant="outline"
                                    role="combobox"
                                    className={cn(
                                      "w-full justify-between",
                                      !field.value && "text-muted-foreground"
                                    )}
                                  >
                                    {field.value
                                      ? members.find(
                                        (member) => member.id == field.value
                                      )?.firstName
                                      : "Seleccionar Responsable"}
                                    <ChevronsUpDown className="opacity-50"/>
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-[220px] p-0">
                                <Command>
                                  <CommandInput
                                    placeholder="Buscar categoria..."
                                    className="h-9"
                                  />
                                  <CommandList>
                                    <CommandEmpty>No framework found.</CommandEmpty>
                                    <CommandGroup>
                                      {members.map((member) => (
                                        <CommandItem
                                          value={member.firstName + " " + member.lastName}
                                          key={member.id}
                                          onSelect={() => {
                                            form.setValue("responsibleId", member.id)
                                          }}
                                        >
                                          <span className="w-3 h-3 rounded-full" style={{
                                            backgroundColor: member.color
                                          }}></span>
                                          {member.firstName + " " + member.lastName}
                                          <Check
                                            className={cn(
                                              "ml-auto",
                                              member.id === field.value
                                                ? "opacity-100"
                                                : "opacity-0"
                                            )}
                                          />
                                        </CommandItem>
                                      ))}
                                    </CommandGroup>
                                  </CommandList>
                                </Command>
                              </PopoverContent>
                            </Popover>
                          </FormItem>
                        )}
                      />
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
                                placeholder=""
                                className="resize-none"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage/>
                          </FormItem>
                        )}
                      />
                    </div>


                    <DialogFooter>
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancelar
                      </Button>
                      <Button type="submit" disabled={form.formState.isSubmitting}>
                        {form.formState.isSubmitting ? "Guardando..." : selectedInventory ? "Actualizar Equipo" : "Agregar Activo"}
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
    </div>
  )
}
