import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {Plus, Search} from "lucide-react";
import {Input} from "@/components/ui/input";
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription, DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import {Badge} from "@/components/ui/badge";
import {Dispatch, SetStateAction, useState} from "react";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {CampaignFormData, campaignSchema} from "@/lib/validations";
import {Label} from "@/components/ui/label";
import {Textarea} from "@/components/ui/textarea";
import Link from "next/link";


interface Props {
  setReload: Dispatch<SetStateAction<number>>
}

export default function Donations({setReload}: Props) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const form = useForm<CampaignFormData>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      name: "",
      description: "",
      goal: "",
      startDate: "",
      endDate: "",
    },
  })

  const onSubmit = async (data: CampaignFormData) => {
  }

  return (
    <>
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground"/>
            <Input placeholder="Buscar donaciones..." className="pl-8"/>
          </div>
          <Select>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filtrar por campaña"/>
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
        <div>
          <Button variant="link" asChild>
            <Link href="/finances/donation-categories">Categorías de Donaciones</Link>
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4"/>
                Nueva Campaña
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Crear Nueva Campaña</DialogTitle>
                <DialogDescription>Configura una nueva campaña de donaciones para la iglesia.</DialogDescription>
              </DialogHeader>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <div className="grid gap-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="campaign-name">Nombre de la Campaña</Label>
                    <Input
                      id="campaign-name"
                      placeholder="Ej: Construcción del nuevo templo"
                      {...form.register("name")}
                      className={form.formState.errors.name ? "border-red-500" : ""}
                    />
                    {form.formState.errors.name && (
                      <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="campaign-description">Descripción</Label>
                    <Textarea
                      id="campaign-description"
                      placeholder="Describe el propósito y objetivos de la campaña..."
                      {...form.register("description")}
                      className={form.formState.errors.description ? "border-red-500" : ""}
                    />
                    {form.formState.errors.description && (
                      <p className="text-sm text-red-500">{form.formState.errors.description.message}</p>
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
                        {...form.register("goal")}
                        className={form.formState.errors.goal ? "border-red-500" : ""}
                      />
                      {form.formState.errors.goal && (
                        <p className="text-sm text-red-500">{form.formState.errors.goal.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="campaign-category">Categoría</Label>
                      <Select
                        value={form.watch("categoryId")}
                        onValueChange={(value) => form.setValue("categoryId", value as any)}
                      >
                        <SelectTrigger className={form.formState.errors.categoryId ? "border-red-500" : ""}>
                          <SelectValue placeholder="Seleccionar categoría"/>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="construccion">Construcción</SelectItem>
                          <SelectItem value="mision">Misión</SelectItem>
                          <SelectItem value="navidad">Navidad</SelectItem>
                          <SelectItem value="especial">Especial</SelectItem>
                          <SelectItem value="emergencia">Emergencia</SelectItem>
                        </SelectContent>
                      </Select>
                      {form.formState.errors.categoryId && (
                        <p className="text-sm text-red-500">{form.formState.errors.categoryId.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="campaign-start">Fecha de Inicio</Label>
                      <Input
                        id="campaign-start"
                        type="date"
                        {...form.register("startDate")}
                        className={form.formState.errors.startDate ? "border-red-500" : ""}
                      />
                      {form.formState.errors.startDate && (
                        <p className="text-sm text-red-500">{form.formState.errors.startDate.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="campaign-end">Fecha de Fin</Label>
                      <Input
                        id="campaign-end"
                        type="date"
                        {...form.register("endDate")}
                        className={form.formState.errors.endDate ? "border-red-500" : ""}
                      />
                      {form.formState.errors.endDate && (
                        <p className="text-sm text-red-500">{form.formState.errors.endDate.message}</p>
                      )}
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting ? "Creando..." : "Crear Campaña"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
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
                <div className="bg-blue-600 h-2 rounded-full" style={{width: "68%"}}></div>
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
                <div className="bg-green-600 h-2 rounded-full" style={{width: "92%"}}></div>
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
                <div className="bg-orange-600 h-2 rounded-full" style={{width: "45%"}}></div>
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
    </>
  )
}