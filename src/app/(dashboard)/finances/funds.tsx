import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {DollarSign} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import {Label} from "@/components/ui/label";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Input} from "@/components/ui/input";
import {Button} from "@/components/ui/button";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {useState} from "react";
import {useToast} from "@/hooks/use-toast";
import {z} from "zod";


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

type TransferFormData = z.infer<typeof transferSchema>

export default function Funds() {
  const [isTransferDialogOpen, setIsTransferDialogOpen] = useState(false)

  const {toast} = useToast()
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

  <>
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
  </>
}