"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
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

// Nuevo esquema para campañas de donación
const campaignSchema = z.object({
  name: z.string().min(3, "El nombre debe tener al menos 3 caracteres"),
  description: z.string().min(10, "La descripción debe tener al menos 10 caracteres"),
  goal: z
    .string()
    .min(1, "La meta es requerida")
    .refine((val) => {
      const num = Number.parseFloat(val)
      return !isNaN(num) && num > 0
    }, "Debe ser un número mayor a 0"),
  startDate: z.string().min(1, "La fecha de inicio es requerida"),
  endDate: z.string().min(1, "La fecha de fin es requerida"),
  category: z.enum(["construccion", "mision", "navidad", "especial", "emergencia"]),
})

// Nuevo esquema para transferencias
const transferSchema = z.object({
  fromFund: z.string().min(1, "Selecciona el fondo origen"),
  toFund: z.string().min(1, "Selecciona el fondo destino"),
  amount: z
    .string()
    .min(1, "El monto es requerido")
    .refine((val) => {
      const num = Number.parseFloat(val)
      return !isNaN(num) && num > 0
    }, "Debe ser un número mayor a 0"),
  reason: z.string().min(5, "El motivo debe tener al menos 5 caracteres"),
})

type IncomeFormData = z.infer<typeof incomeSchema>
type ExpenseFormData = z.infer<typeof expenseSchema>
type CampaignFormData = z.infer<typeof campaignSchema>
type TransferFormData = z.infer<typeof transferSchema>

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
  const [isCampaignDialogOpen, setIsCampaignDialogOpen] = useState(false)
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false)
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

  const campaignForm = useForm<CampaignFormData>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      name: "",
      description: "",
      goal: "",
      startDate: "",
      endDate: "",
      category: "especial",
    },
  })

  const transferForm = useForm<TransferFormData>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      fromFund: "",
      toFund: "",
      amount: "",
      reason: "",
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

  const handleCampaignSubmit = (data: CampaignFormData) => {
    console.log("Campaign data:", data)
    toast({
      title: "Campaña creada",
      description: `La campaña "${data.name}" ha sido creada exitosamente.`,
    })
    setIsCampaignDialogOpen(false)
    campaignForm.reset()
  }

  const handleTransferSubmit = (data: TransferFormData) => {
    console.log("Transfer data:", data)
    toast({
      title: "Transferencia realizada",
      description: `Se ha transferido $${data.amount} exitosamente.`,
    })
    setIsTransferDialogOpen(false)
    transferForm.reset()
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
          <div className="flex justify-between items-center">
            <div className="flex gap-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Buscar donaciones..." className="pl-8" />
              </div>
              <Select>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Filtrar por campaña" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value="construccion">Construcción</SelectItem>
                  <SelectItem value="mision">Misión</SelectItem>
                  <SelectItem value="navidad">Navidad</SelectItem>
                  <SelectItem value="especial">Especial</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Dialog open={isCampaignDialogOpen} onOpenChange={setIsCampaignDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Nueva Campaña
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>Crear Nueva Campaña</DialogTitle>
                  <DialogDescription>Configura una nueva campaña de donaciones para la iglesia.</DialogDescription>
                </DialogHeader>
                <form onSubmit={campaignForm.handleSubmit(handleCampaignSubmit)}>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="campaign-name">Nombre de la Campaña</Label>
                      <Input
                        id="campaign-name"
                        placeholder="Ej: Construcción del nuevo templo"
                        {...campaignForm.register("name")}
                        className={campaignForm.formState.errors.name ? "border-red-500" : ""}
                      />
                      {campaignForm.formState.errors.name && (
                        <p className="text-sm text-red-500">{campaignForm.formState.errors.name.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="campaign-description">Descripción</Label>
                      <Textarea
                        id="campaign-description"
                        placeholder="Describe el propósito y objetivos de la campaña..."
                        {...campaignForm.register("description")}
                        className={campaignForm.formState.errors.description ? "border-red-500" : ""}
                      />
                      {campaignForm.formState.errors.description && (
                        <p className="text-sm text-red-500">{campaignForm.formState.errors.description.message}</p>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="campaign-goal">Meta ($)</Label>
                        <Input
                          id="campaign-goal"
                          type="number"
                          step="0.01"
                          placeholder="50000.00"
                          {...campaignForm.register("goal")}
                          className={campaignForm.formState.errors.goal ? "border-red-500" : ""}
                        />
                        {campaignForm.formState.errors.goal && (
                          <p className="text-sm text-red-500">{campaignForm.formState.errors.goal.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="campaign-category">Categoría</Label>
                        <Select
                          value={campaignForm.watch("category")}
                          onValueChange={(value) => campaignForm.setValue("category", value as any)}
                        >
                          <SelectTrigger className={campaignForm.formState.errors.category ? "border-red-500" : ""}>
                            <SelectValue placeholder="Seleccionar categoría" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="construccion">Construcción</SelectItem>
                            <SelectItem value="mision">Misión</SelectItem>
                            <SelectItem value="navidad">Navidad</SelectItem>
                            <SelectItem value="especial">Especial</SelectItem>
                            <SelectItem value="emergencia">Emergencia</SelectItem>
                          </SelectContent>
                        </Select>
                        {campaignForm.formState.errors.category && (
                          <p className="text-sm text-red-500">{campaignForm.formState.errors.category.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="campaign-start">Fecha de Inicio</Label>
                        <Input
                          id="campaign-start"
                          type="date"
                          {...campaignForm.register("startDate")}
                          className={campaignForm.formState.errors.startDate ? "border-red-500" : ""}
                        />
                        {campaignForm.formState.errors.startDate && (
                          <p className="text-sm text-red-500">{campaignForm.formState.errors.startDate.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="campaign-end">Fecha de Fin</Label>
                        <Input
                          id="campaign-end"
                          type="date"
                          {...campaignForm.register("endDate")}
                          className={campaignForm.formState.errors.endDate ? "border-red-500" : ""}
                        />
                        {campaignForm.formState.errors.endDate && (
                          <p className="text-sm text-red-500">{campaignForm.formState.errors.endDate.message}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={campaignForm.formState.isSubmitting}>
                      {campaignForm.formState.isSubmitting ? "Creando..." : "Crear Campaña"}
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Campaña Construcción</CardTitle>
                <CardDescription>Meta: $50,000</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progreso</span>
                    <span>68%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: "68%" }}></div>
                  </div>
                  <div className="flex justify-between items-center mt-4">
                    <div>
                      <p className="text-2xl font-bold text-green-600">$34,000</p>
                      <p className="text-xs text-muted-foreground">Recaudado</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">45 donantes</p>
                      <p className="text-xs text-muted-foreground">Participantes</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Misión África</CardTitle>
                <CardDescription>Meta: $25,000</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progreso</span>
                    <span>92%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: "92%" }}></div>
                  </div>
                  <div className="flex justify-between items-center mt-4">
                    <div>
                      <p className="text-2xl font-bold text-green-600">$23,000</p>
                      <p className="text-xs text-muted-foreground">Recaudado</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">32 donantes</p>
                      <p className="text-xs text-muted-foreground">Participantes</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Campaña Navidad</CardTitle>
                <CardDescription>Meta: $15,000</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progreso</span>
                    <span>45%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-orange-600 h-2 rounded-full" style={{ width: "45%" }}></div>
                  </div>
                  <div className="flex justify-between items-center mt-4">
                    <div>
                      <p className="text-2xl font-bold text-green-600">$6,750</p>
                      <p className="text-xs text-muted-foreground">Recaudado</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">28 donantes</p>
                      <p className="text-xs text-muted-foreground">Participantes</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Top Donantes del Mes</CardTitle>
              <CardDescription>Reconocimiento a nuestros principales colaboradores</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Donante</TableHead>
                    <TableHead>Campaña</TableHead>
                    <TableHead>Frecuencia</TableHead>
                    <TableHead className="text-right">Total Donado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Carlos López</TableCell>
                    <TableCell>
                      <Badge variant="outline">Construcción</Badge>
                    </TableCell>
                    <TableCell>Mensual</TableCell>
                    <TableCell className="text-right font-medium text-green-600">$2,500</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">María García</TableCell>
                    <TableCell>
                      <Badge variant="outline">Misión</Badge>
                    </TableCell>
                    <TableCell>Semanal</TableCell>
                    <TableCell className="text-right font-medium text-green-600">$1,800</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Juan Pérez</TableCell>
                    <TableCell>
                      <Badge variant="outline">General</Badge>
                    </TableCell>
                    <TableCell>Quincenal</TableCell>
                    <TableCell className="text-right font-medium text-green-600">$1,200</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Ana Rodríguez</TableCell>
                    <TableCell>
                      <Badge variant="outline">Navidad</Badge>
                    </TableCell>
                    <TableCell>Única</TableCell>
                    <TableCell className="text-right font-medium text-green-600">$1,000</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="funds" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Caja General</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$8,500</div>
                <p className="text-xs text-muted-foreground">Disponible para gastos operativos</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Fondo Construcción</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$34,000</div>
                <p className="text-xs text-muted-foreground">Reservado para obras</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Fondo Misiones</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$12,300</div>
                <p className="text-xs text-muted-foreground">Para actividades misioneras</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Fondo Emergencia</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$5,600</div>
                <p className="text-xs text-muted-foreground">Reserva de emergencia</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Transferencias Recientes</CardTitle>
                <CardDescription>Movimientos entre fondos</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <div>
                        <p className="font-medium">Caja General → Fondo Construcción</p>
                        <p className="text-sm text-muted-foreground">15 Ene 2024</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">$2,000</p>
                      <Badge variant="secondary">Completada</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <div>
                        <p className="font-medium">Fondo Misiones → Caja General</p>
                        <p className="text-sm text-muted-foreground">12 Ene 2024</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">$500</p>
                      <Badge variant="secondary">Completada</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <div>
                        <p className="font-medium">Caja General → Fondo Emergencia</p>
                        <p className="text-sm text-muted-foreground">10 Ene 2024</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">$1,000</p>
                      <Badge variant="outline">Pendiente</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Nueva Transferencia</CardTitle>
                <CardDescription>Mover fondos entre cuentas</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={transferForm.handleSubmit(handleTransferSubmit)}>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="from-fund">Desde</Label>
                      <Select
                        value={transferForm.watch("fromFund")}
                        onValueChange={(value) => transferForm.setValue("fromFund", value)}
                      >
                        <SelectTrigger className={transferForm.formState.errors.fromFund ? "border-red-500" : ""}>
                          <SelectValue placeholder="Seleccionar fondo origen" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">Caja General ($8,500)</SelectItem>
                          <SelectItem value="construccion">Fondo Construcción ($34,000)</SelectItem>
                          <SelectItem value="misiones">Fondo Misiones ($12,300)</SelectItem>
                          <SelectItem value="emergencia">Fondo Emergencia ($5,600)</SelectItem>
                        </SelectContent>
                      </Select>
                      {transferForm.formState.errors.fromFund && (
                        <p className="text-sm text-red-500">{transferForm.formState.errors.fromFund.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="to-fund">Hacia</Label>
                      <Select
                        value={transferForm.watch("toFund")}
                        onValueChange={(value) => transferForm.setValue("toFund", value)}
                      >
                        <SelectTrigger className={transferForm.formState.errors.toFund ? "border-red-500" : ""}>
                          <SelectValue placeholder="Seleccionar fondo destino" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="general">Caja General</SelectItem>
                          <SelectItem value="construccion">Fondo Construcción</SelectItem>
                          <SelectItem value="misiones">Fondo Misiones</SelectItem>
                          <SelectItem value="emergencia">Fondo Emergencia</SelectItem>
                        </SelectContent>
                      </Select>
                      {transferForm.formState.errors.toFund && (
                        <p className="text-sm text-red-500">{transferForm.formState.errors.toFund.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="transfer-amount">Monto</Label>
                      <Input
                        id="transfer-amount"
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        {...transferForm.register("amount")}
                        className={transferForm.formState.errors.amount ? "border-red-500" : ""}
                      />
                      {transferForm.formState.errors.amount && (
                        <p className="text-sm text-red-500">{transferForm.formState.errors.amount.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="transfer-reason">Motivo</Label>
                      <Input
                        id="transfer-reason"
                        placeholder="Descripción de la transferencia"
                        {...transferForm.register("reason")}
                        className={transferForm.formState.errors.reason ? "border-red-500" : ""}
                      />
                      {transferForm.formState.errors.reason && (
                        <p className="text-sm text-red-500">{transferForm.formState.errors.reason.message}</p>
                      )}
                    </div>

                    <Button type="submit" className="w-full" disabled={transferForm.formState.isSubmitting}>
                      {transferForm.formState.isSubmitting ? "Procesando..." : "Realizar Transferencia"}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Historial de Fondos</CardTitle>
              <CardDescription>Movimientos y balances históricos</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Fecha</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Fondo</TableHead>
                    <TableHead>Descripción</TableHead>
                    <TableHead className="text-right">Monto</TableHead>
                    <TableHead className="text-right">Balance</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>15 Ene 2024</TableCell>
                    <TableCell>
                      <Badge variant="outline">Transferencia</Badge>
                    </TableCell>
                    <TableCell>Construcción</TableCell>
                    <TableCell>Transferencia desde Caja General</TableCell>
                    <TableCell className="text-right text-green-600">+$2,000</TableCell>
                    <TableCell className="text-right">$34,000</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>14 Ene 2024</TableCell>
                    <TableCell>
                      <Badge variant="secondary">Donación</Badge>
                    </TableCell>
                    <TableCell>Misiones</TableCell>
                    <TableCell>Donación especial para misión</TableCell>
                    <TableCell className="text-right text-green-600">+$1,500</TableCell>
                    <TableCell className="text-right">$12,300</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>12 Ene 2024</TableCell>
                    <TableCell>
                      <Badge variant="outline">Transferencia</Badge>
                    </TableCell>
                    <TableCell>General</TableCell>
                    <TableCell>Transferencia desde Misiones</TableCell>
                    <TableCell className="text-right text-green-600">+$500</TableCell>
                    <TableCell className="text-right">$8,500</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>10 Ene 2024</TableCell>
                    <TableCell>
                      <Badge variant="destructive">Gasto</Badge>
                    </TableCell>
                    <TableCell>General</TableCell>
                    <TableCell>Pago servicios públicos</TableCell>
                    <TableCell className="text-right text-red-600">-$450</TableCell>
                    <TableCell className="text-right">$8,000</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
