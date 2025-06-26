"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Search, Edit, Trash2, Package, MapPin, DollarSign } from "lucide-react"
import { toast } from "sonner"

// Tipos para el inventario
interface InventoryItem {
  id: string
  name: string
  description: string
  code: string
  category: string
  subcategory: string
  condition: "nuevo" | "bueno" | "regular" | "malo" | "fuera_servicio"
  location: string
  acquisitionValue: number
  acquisitionDate: string
  responsible: string
  notes?: string
  createdAt: string
  updatedAt: string
}

// Datos de prueba
const mockInventoryData: InventoryItem[] = [
  {
    id: "1",
    name: "Sillas de Plástico",
    description: "Sillas blancas de plástico para eventos",
    code: "MOB-001",
    category: "mobiliario",
    subcategory: "sillas",
    condition: "bueno",
    location: "santuario",
    acquisitionValue: 2500,
    acquisitionDate: "2023-01-15",
    responsible: "Juan Pérez",
    notes: "50 unidades disponibles",
    createdAt: "2023-01-15T10:00:00Z",
    updatedAt: "2023-01-15T10:00:00Z",
  },
  {
    id: "2",
    name: "Micrófono Inalámbrico",
    description: "Micrófono inalámbrico Shure SM58",
    code: "AUD-001",
    category: "equipos_sonido",
    subcategory: "microfonos",
    condition: "nuevo",
    location: "plataforma",
    acquisitionValue: 15000,
    acquisitionDate: "2023-06-10",
    responsible: "María González",
    notes: "Incluye receptor y baterías",
    createdAt: "2023-06-10T14:30:00Z",
    updatedAt: "2023-06-10T14:30:00Z",
  },
  {
    id: "3",
    name: "Piano Digital",
    description: "Piano digital Yamaha P-125",
    code: "INS-001",
    category: "instrumentos",
    subcategory: "teclados",
    condition: "bueno",
    location: "plataforma",
    acquisitionValue: 45000,
    acquisitionDate: "2022-03-20",
    responsible: "Carlos Ruiz",
    notes: "88 teclas pesadas",
    createdAt: "2022-03-20T09:15:00Z",
    updatedAt: "2022-03-20T09:15:00Z",
  },
  {
    id: "4",
    name: "Proyector",
    description: "Proyector Epson PowerLite",
    code: "TEC-001",
    category: "tecnologia",
    subcategory: "proyectores",
    condition: "regular",
    location: "salon_principal",
    acquisitionValue: 25000,
    acquisitionDate: "2021-08-05",
    responsible: "Ana López",
    notes: "Necesita cambio de lámpara pronto",
    createdAt: "2021-08-05T16:45:00Z",
    updatedAt: "2023-11-15T10:20:00Z",
  },
  {
    id: "5",
    name: "Mesa de Reuniones",
    description: "Mesa rectangular de madera para 8 personas",
    code: "MOB-002",
    category: "mobiliario",
    subcategory: "mesas",
    condition: "bueno",
    location: "oficina_pastoral",
    acquisitionValue: 8000,
    acquisitionDate: "2022-11-12",
    responsible: "Pastor Miguel",
    notes: "Incluye 8 sillas",
    createdAt: "2022-11-12T11:00:00Z",
    updatedAt: "2022-11-12T11:00:00Z",
  },
]

const categories = [
  { value: "mobiliario", label: "Mobiliario" },
  { value: "equipos_sonido", label: "Equipos de Sonido" },
  { value: "instrumentos", label: "Instrumentos Musicales" },
  { value: "tecnologia", label: "Tecnología" },
  { value: "decoracion", label: "Decoración" },
  { value: "limpieza", label: "Limpieza" },
  { value: "oficina", label: "Oficina" },
  { value: "cocina", label: "Cocina" },
]

const locations = [
  { value: "santuario", label: "Santuario" },
  { value: "plataforma", label: "Plataforma" },
  { value: "salon_principal", label: "Salón Principal" },
  { value: "oficina_pastoral", label: "Oficina Pastoral" },
  { value: "salon_jovenes", label: "Salón de Jóvenes" },
  { value: "cocina", label: "Cocina" },
  { value: "almacen", label: "Almacén" },
  { value: "entrada", label: "Entrada" },
]

const conditions = [
  { value: "nuevo", label: "Nuevo", color: "bg-green-100 text-green-800" },
  { value: "bueno", label: "Bueno", color: "bg-blue-100 text-blue-800" },
  { value: "regular", label: "Regular", color: "bg-yellow-100 text-yellow-800" },
  { value: "malo", label: "Malo", color: "bg-orange-100 text-orange-800" },
  { value: "fuera_servicio", label: "Fuera de Servicio", color: "bg-red-100 text-red-800" },
]

export default function InventoryPage() {
  const [inventory, setInventory] = useState<InventoryItem[]>(mockInventoryData)
  const [filteredInventory, setFilteredInventory] = useState<InventoryItem[]>(mockInventoryData)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string>("all")
  const [selectedLocation, setSelectedLocation] = useState<string>("all")
  const [selectedCondition, setSelectedCondition] = useState<string>("all")
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null)

  // Formulario para nuevo/editar item
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    subcategory: "",
    condition: "bueno" as const,
    location: "",
    acquisitionValue: "",
    acquisitionDate: "",
    responsible: "",
    notes: "",
  })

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

  // Generar código automático
  const generateCode = (category: string) => {
    const prefix = category.substring(0, 3).toUpperCase()
    const count = inventory.filter((item) => item.category === category).length + 1
    return `${prefix}-${count.toString().padStart(3, "0")}`
  }

  // Manejar envío del formulario
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingItem) {
      // Editar item existente
      const updatedItem: InventoryItem = {
        ...editingItem,
        ...formData,
        acquisitionValue: Number.parseFloat(formData.acquisitionValue),
        updatedAt: new Date().toISOString(),
      }

      setInventory((prev) => prev.map((item) => (item.id === editingItem.id ? updatedItem : item)))
      toast.success("Activo actualizado correctamente")
      setIsEditDialogOpen(false)
    } else {
      // Crear nuevo item
      const newItem: InventoryItem = {
        id: Date.now().toString(),
        ...formData,
        code: generateCode(formData.category),
        acquisitionValue: Number.parseFloat(formData.acquisitionValue),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }

      setInventory((prev) => [...prev, newItem])
      toast.success("Activo agregado correctamente")
      setIsAddDialogOpen(false)
    }

    // Resetear formulario
    setFormData({
      name: "",
      description: "",
      category: "",
      subcategory: "",
      condition: "bueno",
      location: "",
      acquisitionValue: "",
      acquisitionDate: "",
      responsible: "",
      notes: "",
    })
    setEditingItem(null)
  }

  // Manejar edición
  const handleEdit = (item: InventoryItem) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      description: item.description,
      category: item.category,
      subcategory: item.subcategory,
      condition: item.condition,
      location: item.location,
      acquisitionValue: item.acquisitionValue.toString(),
      acquisitionDate: item.acquisitionDate,
      responsible: item.responsible,
      notes: item.notes || "",
    })
    setIsEditDialogOpen(true)
  }

  // Manejar eliminación
  const handleDelete = (id: string) => {
    if (confirm("¿Estás seguro de que quieres eliminar este activo?")) {
      setInventory((prev) => prev.filter((item) => item.id !== id))
      toast.success("Activo eliminado correctamente")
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventario</h1>
          <p className="text-muted-foreground">Gestión de activos fijos de la iglesia</p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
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
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Categoría *</Label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) => setFormData({ ...formData, category: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar categoría" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descripción *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="condition">Condición *</Label>
                  <Select
                    value={formData.condition}
                    onValueChange={(value: any) => setFormData({ ...formData, condition: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {conditions.map((condition) => (
                        <SelectItem key={condition.value} value={condition.value}>
                          {condition.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Ubicación *</Label>
                  <Select
                    value={formData.location}
                    onValueChange={(value) => setFormData({ ...formData, location: value })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Seleccionar ubicación" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location.value} value={location.value}>
                          {location.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="acquisitionValue">Valor de Adquisición *</Label>
                  <Input
                    id="acquisitionValue"
                    type="number"
                    step="0.01"
                    value={formData.acquisitionValue}
                    onChange={(e) => setFormData({ ...formData, acquisitionValue: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="acquisitionDate">Fecha de Adquisición *</Label>
                  <Input
                    id="acquisitionDate"
                    type="date"
                    value={formData.acquisitionDate}
                    onChange={(e) => setFormData({ ...formData, acquisitionDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="responsible">Responsable *</Label>
                <Input
                  id="responsible"
                  value={formData.responsible}
                  onChange={(e) => setFormData({ ...formData, responsible: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notas</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit">Agregar Activo</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Estadísticas */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total de Activos</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalItems}</div>
            <p className="text-xs text-muted-foreground">Activos registrados</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Valor Total</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${totalValue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Valor de adquisición</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">En Buen Estado</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{itemsByCondition.find((c) => c.value === "bueno")?.count || 0}</div>
            <p className="text-xs text-muted-foreground">Activos en buen estado</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Necesitan Atención</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {(itemsByCondition.find((c) => c.value === "malo")?.count || 0) +
                (itemsByCondition.find((c) => c.value === "fuera_servicio")?.count || 0)}
            </div>
            <p className="text-xs text-muted-foreground">Requieren mantenimiento</p>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle>Filtros</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="search">Buscar</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Buscar por nombre, código..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Categoría</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las categorías</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Ubicación</Label>
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las ubicaciones</SelectItem>
                  {locations.map((location) => (
                    <SelectItem key={location.value} value={location.value}>
                      {location.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Condición</Label>
              <Select value={selectedCondition} onValueChange={setSelectedCondition}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las condiciones</SelectItem>
                  {conditions.map((condition) => (
                    <SelectItem key={condition.value} value={condition.value}>
                      {condition.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabla de inventario */}
      <Card>
        <CardHeader>
          <CardTitle>Activos ({filteredInventory.length})</CardTitle>
          <CardDescription>Lista de todos los activos registrados en el inventario</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Código</TableHead>
                  <TableHead>Nombre</TableHead>
                  <TableHead>Categoría</TableHead>
                  <TableHead>Condición</TableHead>
                  <TableHead>Ubicación</TableHead>
                  <TableHead>Responsable</TableHead>
                  <TableHead>Valor</TableHead>
                  <TableHead>Acciones</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInventory.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-mono">{item.code}</TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{item.name}</div>
                        <div className="text-sm text-muted-foreground">{item.description}</div>
                      </div>
                    </TableCell>
                    <TableCell>{categories.find((c) => c.value === item.category)?.label || item.category}</TableCell>
                    <TableCell>{getConditionBadge(item.condition)}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <MapPin className="mr-1 h-3 w-3" />
                        {locations.find((l) => l.value === item.location)?.label || item.location}
                      </div>
                    </TableCell>
                    <TableCell>{item.responsible}</TableCell>
                    <TableCell>${item.acquisitionValue.toLocaleString()}</TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(item)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(item.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Dialog de edición */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Editar Activo</DialogTitle>
            <DialogDescription>Modifica la información del activo seleccionado.</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Nombre *</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-category">Categoría *</Label>
                <Select
                  value={formData.category}
                  onValueChange={(value) => setFormData({ ...formData, category: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar categoría" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => (
                      <SelectItem key={category.value} value={category.value}>
                        {category.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-description">Descripción *</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-condition">Condición *</Label>
                <Select
                  value={formData.condition}
                  onValueChange={(value: any) => setFormData({ ...formData, condition: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {conditions.map((condition) => (
                      <SelectItem key={condition.value} value={condition.value}>
                        {condition.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-location">Ubicación *</Label>
                <Select
                  value={formData.location}
                  onValueChange={(value) => setFormData({ ...formData, location: value })}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Seleccionar ubicación" />
                  </SelectTrigger>
                  <SelectContent>
                    {locations.map((location) => (
                      <SelectItem key={location.value} value={location.value}>
                        {location.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="edit-acquisitionValue">Valor de Adquisición *</Label>
                <Input
                  id="edit-acquisitionValue"
                  type="number"
                  step="0.01"
                  value={formData.acquisitionValue}
                  onChange={(e) => setFormData({ ...formData, acquisitionValue: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-acquisitionDate">Fecha de Adquisición *</Label>
                <Input
                  id="edit-acquisitionDate"
                  type="date"
                  value={formData.acquisitionDate}
                  onChange={(e) => setFormData({ ...formData, acquisitionDate: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-responsible">Responsable *</Label>
              <Input
                id="edit-responsible"
                value={formData.responsible}
                onChange={(e) => setFormData({ ...formData, responsible: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="edit-notes">Notas</Label>
              <Textarea
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancelar
              </Button>
              <Button type="submit">Actualizar Activo</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
