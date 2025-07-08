"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Plus, Search, Download, DollarSign, TrendingUp, TrendingDown } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

// Importar validación con Zod
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

// Esquemas específicos para finanzas
const incomeSchema = z.object({
  type: z.enum(["diezmo", "ofrenda", "evento", "donacion"]),
  amount: z
    .string()
    .min(1, "El monto es requerido")
    .refine((val) => {
      const num = Number.parseFloat(val)
      return !isNaN(num) && num > 0
    }, "Debe ser un número mayor a 0"),
  donor: z.string().min(1, "El donante es requerido"),
  date: z.string().min(1, "La fecha es requerida"),
})

const expenseSchema = z.object({
  category: z.enum(["servicios", "construccion", "equipos", "oficina"]),
  amount: z
    .string()
    .min(1, "El monto es requerido")
    .refine((val) => {
      const num = Number.parseFloat(val)
      return !isNaN(num) && num > 0
    }, "Debe ser un número mayor a 0"),
  description: z.string().min(3, "La descripción debe tener al menos 3 caracteres"),
  date: z.string().min(1, "La fecha es requerida"),
})

type IncomeFormData = z.infer<typeof incomeSchema>
type ExpenseFormData = z.infer<typeof expenseSchema>

const incomeData = [
  { id: 1, date: "2024-01-15", type: "Diezmo", amount: 1500, donor: "Juan Pérez", category: "diezmo" },
  { id: 2, date: "2024-01-15", type: "Ofrenda", amount: 300, donor: "María García", category: "ofrenda" },
  { id: 3, date: "2024-01-14", type: "Evento", amount: 800, donor: "Varios", category: "evento" },
  { id: 4, date: "2024-01-13", type: "Donación", amount: 2000, donor: "Carlos López", category: "donacion" },
]

const expenseData = [
  {
    id: 1,
    date: "2024-01-15",
    description: "Servicios públicos",
    amount: 450,
    category: "servicios",
    status: "pagado",
  },
  {
    id: 2,
    date: "2024-01-14",
    description: "Material de construcción",
    amount: 1200,
    category: "construccion",
    status: "pendiente",
  },
  { id: 3, date: "2024-01-13", description: "Equipos de sonido", amount: 800, category: "equipos", status: "pagado" },
  {
    id: 4,
    date: "2024-01-12",
    description: "Materiales de oficina",
    amount: 150,
    category: "oficina",
    status: "pagado",
  },
]

export default function FinancesPage() {
  const [isIncomeDialogOpen, setIsIncomeDialogOpen] = useState(false)
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false)
  const { toast } = useToast()

  // Configurar formularios con Zod
  const incomeForm = useForm<IncomeFormData>({
    resolver: zodResolver(incomeSchema),
    defaultValues: {
      type: "diezmo",
      amount: "",
      donor: "",
      date: "",
    },
  })

  const expenseForm = useForm<ExpenseFormData>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      category: "servicios",
      amount: "",
      description: "",
      date: "",
    },
  })

  const handleIncomeSubmit = (data: IncomeFormData) => {
    console.log("Income data:", data)
    toast({
      title: "Ingreso registrado",
      description: "El ingreso ha sido registrado exitosamente.",
    })
    setIsIncomeDialogOpen(false)
    incomeForm.reset()
  }

  const handleExpenseSubmit = (data: ExpenseFormData) => {
    console.log("Expense data:", data)
    toast({
      title: "Gasto registrado",
      description: "El gasto ha sido registrado exitosamente.",
    })
    setIsExpenseDialogOpen(false)
    expenseForm.reset()
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Finanzas</h1>
          <p className="text-muted-foreground">Gestión de ingresos, gastos y donaciones de la iglesia</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" />
            Exportar
          </Button>
        </div>
      </div>

      {/* Resumen Financiero */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos del Mes</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">$4,600</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline h-3 w-3 mr-1" />
              +12% vs mes anterior
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gastos del Mes</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">$2,600</div>
            <p className="text-xs text-muted-foreground">
              <TrendingDown className="inline h-3 w-3 mr-1" />
              -5% vs mes anterior
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Balance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">$2,000</div>
            <p className="text-xs text-muted-foreground">Superávit del mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fondos Disponibles</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$15,400</div>
            <p className="text-xs text-muted-foreground">Total en cuentas</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="income" className="space-y-4">
        <TabsList>
          <TabsTrigger value="income">Ingresos</TabsTrigger>
          <TabsTrigger value="expenses">Gastos</TabsTrigger>
          <TabsTrigger value="donations">Donaciones</TabsTrigger>
          <TabsTrigger value="funds">Fondos</TabsTrigger>
        </TabsList>

        <TabsContent value="income" className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar ingresos..." className="pl-8" />
              </div>
              <Select>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filtrar por tipo" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="diezmo">Diezmos</SelectItem>
                  <SelectItem value="ofrenda">Ofrendas</SelectItem>
                  <SelectItem value="evento">Eventos</SelectItem>
                  <SelectItem value="donacion">Donaciones</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Dialog open={isIncomeDialogOpen} onOpenChange={setIsIncomeDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Ingreso
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Registrar Nuevo Ingreso</DialogTitle>
                  <DialogDescription>Ingresa los detalles del nuevo ingreso financiero.</DialogDescription>
                </DialogHeader>
                <form onSubmit={incomeForm.handleSubmit(handleIncomeSubmit)}>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="income-type">Tipo</Label>
                      <Select
                        value={incomeForm.watch("type")}
                        onValueChange={(value) => incomeForm.setValue("type", value as any)}
                      >
                        <SelectTrigger className={incomeForm.formState.errors.type ? "border-red-500" : ""}>
                          <SelectValue placeholder="Seleccionar tipo" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="diezmo">Diezmo</SelectItem>
                          <SelectItem value="ofrenda">Ofrenda</SelectItem>
                          <SelectItem value="evento">Evento</SelectItem>
                          <SelectItem value="donacion">Donación</SelectItem>
                        </SelectContent>
                      </Select>
                      {incomeForm.formState.errors.type && (
                        <p className="text-sm text-red-500">{incomeForm.formState.errors.type.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="amount">Monto</Label>
                      <Input
                        id="amount"
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        {...incomeForm.register("amount")}
                        className={incomeForm.formState.errors.amount ? "border-red-500" : ""}
                      />
                      {incomeForm.formState.errors.amount && (
                        <p className="text-sm text-red-500">{incomeForm.formState.errors.amount.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="donor">Donante</Label>
                      <Input
                        id="donor"
                        placeholder="Nombre del donante"
                        {...incomeForm.register("donor")}
                        className={incomeForm.formState.errors.donor ? "border-red-500" : ""}
                      />
                      {incomeForm.formState.errors.donor && (
                        <p className="text-sm text-red-500">{incomeForm.formState.errors.donor.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="date">Fecha</Label>
                      <Input
                        id="date"
                        type="date"
                        {...incomeForm.register("date")}
                        className={incomeForm.formState.errors.date ? "border-red-500" : ""}
                      />
                      {incomeForm.formState.errors.date && (
                        <p className="text-sm text-red-500">{incomeForm.formState.errors.date.message}</p>
                      )}
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={incomeForm.formState.isSubmitting}>
                      {incomeForm.formState.isSubmitting ? "Registrando..." : "Registrar Ingreso"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Registro de Ingresos</CardTitle>
              <CardDescription>Historial de todos los ingresos registrados</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Donante</TableHead>
                    <TableHead className="text-right">Monto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {incomeData.map((income) => (
                    <TableRow key={income.id}>
                      <TableCell>{income.date}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{income.type}</Badge>
                      </TableCell>
                      <TableCell>{income.donor}</TableCell>
                      <TableCell className="text-right font-medium text-green-600">
                        ${income.amount.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar gastos..." className="pl-8" />
              </div>
              <Select>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filtrar por categoría" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="servicios">Servicios</SelectItem>
                  <SelectItem value="construccion">Construcción</SelectItem>
                  <SelectItem value="equipos">Equipos</SelectItem>
                  <SelectItem value="oficina">Oficina</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Dialog open={isExpenseDialogOpen} onOpenChange={setIsExpenseDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Gasto
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Registrar Nuevo Gasto</DialogTitle>
                  <DialogDescription>Ingresa los detalles del nuevo gasto.</DialogDescription>
                </DialogHeader>
                <form onSubmit={expenseForm.handleSubmit(handleExpenseSubmit)}>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="expense-category">Categoría</Label>
                      <Select
                        value={expenseForm.watch("category")}
                        onValueChange={(value) => expenseForm.setValue("category", value as any)}
                      >
                        <SelectTrigger className={expenseForm.formState.errors.category ? "border-red-500" : ""}>
                          <SelectValue placeholder="Seleccionar categoría" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="servicios">Servicios</SelectItem>
                          <SelectItem value="construccion">Construcción</SelectItem>
                          <SelectItem value="equipos">Equipos</SelectItem>
                          <SelectItem value="oficina">Oficina</SelectItem>
                        </SelectContent>
                      </Select>
                      {expenseForm.formState.errors.category && (
                        <p className="text-sm text-red-500">{expenseForm.formState.errors.category.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="expense-amount">Monto</Label>
                      <Input
                        id="expense-amount"
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        {...expenseForm.register("amount")}
                        className={expenseForm.formState.errors.amount ? "border-red-500" : ""}
                      />
                      {expenseForm.formState.errors.amount && (
                        <p className="text-sm text-red-500">{expenseForm.formState.errors.amount.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="description">Descripción</Label>
                      <Input
                        id="description"
                        placeholder="Descripción del gasto"
                        {...expenseForm.register("description")}
                        className={expenseForm.formState.errors.description ? "border-red-500" : ""}
                      />
                      {expenseForm.formState.errors.description && (
                        <p className="text-sm text-red-500">{expenseForm.formState.errors.description.message}</p>
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="expense-date">Fecha</Label>
                      <Input
                        id="expense-date"
                        type="date"
                        {...expenseForm.register("date")}
                        className={expenseForm.formState.errors.date ? "border-red-500" : ""}
                      />
                      {expenseForm.formState.errors.date && (
                        <p className="text-sm text-red-500">{expenseForm.formState.errors.date.message}</p>
                      )}
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={expenseForm.formState.isSubmitting}>
                      {expenseForm.formState.isSubmitting ? "Registrando..." : "Registrar Gasto"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Registro de Gastos</CardTitle>
              <CardDescription>Historial de todos los gastos registrados</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead>Categoría</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead className="text-right">Monto</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expenseData.map((expense) => (
                    <TableRow key={expense.id}>
                      <TableCell>{expense.date}</TableCell>
                      <TableCell>{expense.description}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{expense.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={expense.status === "pagado" ? "default" : "secondary"}>{expense.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-medium text-red-600">
                        ${expense.amount.toLocaleString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="donations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Seguimiento de Donaciones</CardTitle>
              <CardDescription>Análisis detallado de donaciones por donante y campaña</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Funcionalidad de seguimiento de donaciones en desarrollo...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funds" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Gestión de Fondos</CardTitle>
              <CardDescription>Control de cajas y transferencias internas</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Funcionalidad de gestión de fondos en desarrollo...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
