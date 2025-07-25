"use client"

import {useEffect, useState} from "react"
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card"
import {Button} from "@/components/ui/button"
import {Input} from "@/components/ui/input"
import {Label} from "@/components/ui/label"
import {Badge} from "@/components/ui/badge"
import {Tabs, TabsContent, TabsList, TabsTrigger} from "@/components/ui/tabs"
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select"
import {Textarea} from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table"
import {Plus, Search, Download, DollarSign, TrendingUp, TrendingDown} from "lucide-react"
import {useToast} from "@/hooks/use-toast"

// Importar validación con Zod
import {useForm} from "react-hook-form"
import {zodResolver} from "@hookform/resolvers/zod"
import {z} from "zod"
import Incomes from "@/app/(dashboard)/finances/incomes";
import Expenses from "@/app/(dashboard)/finances/expenses";
import {useSearchParams} from "next/navigation";
import {cn, formatPrice} from "@/lib/utils";
import Donations from "@/app/(dashboard)/finances/donations";
import {useBreadcrumbs} from "@/context/BreadcrumbContext";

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
  {id: 1, date: "2024-01-15", type: "Diezmo", amount: 1500, donor: "Juan Pérez", category: "diezmo"},
  {id: 2, date: "2024-01-15", type: "Ofrenda", amount: 300, donor: "María García", category: "ofrenda"},
  {id: 3, date: "2024-01-14", type: "Evento", amount: 800, donor: "Varios", category: "evento"},
  {id: 4, date: "2024-01-13", type: "Donación", amount: 2000, donor: "Carlos López", category: "donacion"},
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
  {id: 3, date: "2024-01-13", description: "Equipos de sonido", amount: 800, category: "equipos", status: "pagado"},
  {
    id: 4,
    date: "2024-01-12",
    description: "Materiales de oficina",
    amount: 150,
    category: "oficina",
    status: "pagado",
  },
]


interface Statistics {
  currentMonth: string
  lastMonth: string | null
  vsPreviousMonth: number
  totalMonth: string
  totalWeek: string
  totalYear: string
}

interface StatisticsResponse {
  incomes: Statistics
  expenses: Statistics
}

export default function FinancesPage() {
  const [isCampaignDialogOpen, setIsCampaignDialogOpen] = useState(false)
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false)
  const [statisticsResponse, setStatisticsResponse] = useState<StatisticsResponse | null>(null)
  const [reloadStatistics, setReloadStatistics] = useState<number>(0)
  const {toast} = useToast()
  const { setBreadcrumbs } = useBreadcrumbs()


  const transferForm = useForm<TransferFormData>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      fromFund: "",
      toFund: "",
      amount: "",
      reason: "",
    },
  })


  const handleTransferSubmit = (data: TransferFormData) => {
    console.log("Transfer data:", data)
    toast({
      title: "Transferencia realizada",
      description: `Se ha transferido $${data.amount} exitosamente.`,
    })
    setIsTransferDialogOpen(false)
    transferForm.reset()
  }

  const searchParams = useSearchParams()
  const defaultTab = searchParams.get('tab') || 'incomes'

  const fetchStatistics = async () => {
    try {
      const response = await fetch("/api/finances/statistics")
      if (!response.ok) {
        throw new Error("Error al obtener las estadísticas")
      }
      const data = await response.json()
      setStatisticsResponse(data.data)
    } catch (e) {

    } finally {

    }
  }

  useEffect(() => {
    fetchStatistics()
  }, [reloadStatistics])

  useEffect(() => {
    setBreadcrumbs([
      { label: "Finanzas", href: "/finances" },
    ])
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Finanzas</h1>
          <p className="text-muted-foreground">Gestión de ingresos, gastos y donaciones de la iglesia</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4"/>
            Exportar
          </Button>
        </div>
      </div>

      {/* Resumen Financiero */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Ingresos del Mes</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            {statisticsResponse?.incomes && (
              <>
                <div
                  className={cn("text-2xl font-bold", statisticsResponse.incomes.vsPreviousMonth < 0 ? "text-green-600" : "text-red-600")}>{formatPrice(statisticsResponse?.incomes.currentMonth)}</div>
                <p className="text-xs text-muted-foreground">
                  {statisticsResponse?.incomes.vsPreviousMonth < 0 ? (
                    <TrendingUp className="inline h-3 w-3 mr-1"/>
                  ) : (
                    <TrendingDown className="inline h-3 w-3 mr-1"/>
                  )}
                  {`${statisticsResponse?.incomes.vsPreviousMonth.toFixed(2)}%  vs mes anterior:`}
                </p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Gastos del Mes</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            {statisticsResponse?.expenses && (
              <>
                <div
                  className={cn("text-2xl font-bold", statisticsResponse.expenses.vsPreviousMonth > 0 ? "text-green-600" : "text-red-600")}>{formatPrice(statisticsResponse?.expenses.currentMonth)}</div>
                <p className="text-xs text-muted-foreground">
                  {statisticsResponse?.expenses.vsPreviousMonth > 0 ? (
                    <TrendingUp className="inline h-3 w-3 mr-1"/>
                  ) : (
                    <TrendingDown className="inline h-3 w-3 mr-1"/>
                  )}
                  {`${statisticsResponse?.expenses.vsPreviousMonth.toFixed(2)}%  vs mes anterior:`}
                </p>
              </>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Balance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">$2,000</div>
            <p className="text-xs text-muted-foreground">Superávit del mes</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fondos Disponibles</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground"/>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">$15,400</div>
            <p className="text-xs text-muted-foreground">Total en cuentas</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue={defaultTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="incomes">Ingresos</TabsTrigger>
          <TabsTrigger value="expenses">Gastos</TabsTrigger>

          <TabsTrigger value="donations">Donaciones</TabsTrigger>
          <TabsTrigger value="funds">Fondos</TabsTrigger>
        </TabsList>

        <TabsContent value="incomes" className="space-y-4">
          <Incomes setReload={setReloadStatistics}/>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <Expenses setReload={setReloadStatistics}/>
        </TabsContent>

        <TabsContent value="donations" className="space-y-4">
          <Donations setReload={setReloadStatistics} />
        </TabsContent>

        <TabsContent value="funds" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Caja General</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground"/>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$8,500</div>
                <p className="text-xs text-muted-foreground">Disponible para gastos operativos</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Fondo Construcción</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground"/>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$34,000</div>
                <p className="text-xs text-muted-foreground">Reservado para obras</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Fondo Misiones</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground"/>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">$12,300</div>
                <p className="text-xs text-muted-foreground">Para actividades misioneras</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Fondo Emergencia</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground"/>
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
                          <SelectValue placeholder="Seleccionar fondo origen"/>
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
                          <SelectValue placeholder="Seleccionar fondo destino"/>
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
