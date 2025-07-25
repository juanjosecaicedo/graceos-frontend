import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {CalendarIcon, Check, ChevronsUpDown, Plus, Search} from "lucide-react";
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
import {Dispatch, SetStateAction, useEffect, useState} from "react";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {CampaignFormData, campaignSchema} from "@/lib/validations";
import {Textarea} from "@/components/ui/textarea";
import Link from "next/link";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {cn} from "@/lib/utils";
import {format} from "date-fns";
import {Calendar} from "@/components/ui/calendar";
import {useToast} from "@/hooks/use-toast";
import {Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList} from "@/components/ui/command";


interface Props {
  setReload: Dispatch<SetStateAction<number>>
}

const campaignSchemaComplete = campaignSchema.refine((data) => data.endDate > data.startDate, {
  message: "La fecha de fin debe ser mayor a la fecha de inicio",
  path: ["endDate"],
})

export default function Donations({setReload}: Props) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [categories, setCategories] = useState<{
    name: string
    id: number
    color: string
    visible: boolean
  }[]>([])
  const {toast} = useToast()

  const form = useForm<CampaignFormData>({
    resolver: zodResolver(campaignSchemaComplete),
    defaultValues: {
      name: "",
      description: "",
      goal: "",
      startDate: new Date(),
      endDate: new Date(),
    },
  })

  const fetchCategories = async () => {
    try {
      const params = new URLSearchParams({
        perPage: "100",
        visible: "true",
      })
      const response = await fetch(`/api/finances/donations/categories?${params}`)
      if (!response.ok) {
        throw new Error('Error al obtener las categorías de gastos')
      }
      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }

      setCategories(data.data)

    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al obtener las categorías campañas',
        variant: 'destructive',
      })
    } finally {

    }
  }

  const onSubmit = async (data: CampaignFormData) => {
    console.log(data)
  }

  useEffect(() => {
    fetchCategories()
  }, []);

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
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <div className="grid gap-4 py-4">
                    <div className="space-y-2">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({field}) => (
                          <FormItem>
                            <FormLabel>Nombre de la Campaña</FormLabel>
                            <FormControl>
                              <Input placeholder="Ej: Construcción del nuevo templo" {...field} />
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
                                placeholder="Describe el propósito y objetivos de la campaña..."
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
                          name="goal"
                          render={({field}) => (
                            <FormItem>
                              <FormLabel>Meta ($)</FormLabel>
                              <FormControl>
                                <Input type="number" step="0.01" placeholder="50000.00" {...field} />
                              </FormControl>
                              <FormMessage/>
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="space-y-2">
                        {form.formState.errors.categoryId && (
                          <p className="text-sm text-red-500">{form.formState.errors.categoryId.message}</p>
                        )}

                        <FormField
                          control={form.control}
                          name="categoryId"
                          render={({field}) => (
                            <FormItem className="flex flex-col">
                              <FormLabel>Categoria</FormLabel>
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
                                        ? categories.find(
                                          (category) => category.id === field.value
                                        )?.name
                                        : "Seleccionar Categoría"}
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
                                      <CommandEmpty>
                                        No se encontraron categorías.
                                      </CommandEmpty>
                                      <CommandGroup>
                                        {categories.map((category) => (
                                          <CommandItem
                                            value={category.name}
                                            key={category.id}
                                            onSelect={() => {
                                              form.setValue("categoryId", category.id)
                                            }}
                                          >
                                            {category.name}
                                            <Check
                                              className={cn(
                                                "ml-auto",
                                                category.id === field.value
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
                              {categories.length === 0 && (
                                <Link className="text-sm underline" href="/finances/expense-categories">
                                  Crear categoria
                                </Link>
                              )}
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
                          name="startDate"
                          render={({field}) => (
                            <FormItem className="flex flex-col">
                              <FormLabel>Fecha de Inicio</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant={"outline"}
                                      className={cn(
                                        "pl-3 text-left font-normal",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value ? (
                                        format(field.value, "yyyy-MM-dd")
                                      ) : (
                                        <span>Fecha de Inicio</span>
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
                          name="endDate"
                          render={({field}) => (
                            <FormItem className="flex flex-col">
                              <FormLabel>Fecha de Fin</FormLabel>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <FormControl>
                                    <Button
                                      variant={"outline"}
                                      className={cn(
                                        "pl-3 text-left font-normal",
                                        !field.value && "text-muted-foreground"
                                      )}
                                    >
                                      {field.value ? (
                                        format(field.value, "yyyy-MM-dd")
                                      ) : (
                                        <span>Fecha de Fin</span>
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
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={form.formState.isSubmitting}>
                      {form.formState.isSubmitting ? "Creando..." : "Crear Campaña"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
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