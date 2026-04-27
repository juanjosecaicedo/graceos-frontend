import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "@/components/ui/card";
import {CalendarIcon, Check, ChevronsUpDown, LoaderCircle, Pencil, Plus, Search} from "lucide-react";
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
import {Dispatch, SetStateAction, useEffect, useState} from "react";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {CampaignFormData, campaignSchema} from "@/lib/validations";
import {Textarea} from "@/components/ui/textarea";
import Link from "next/link";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {cn, formatPrice} from "@/lib/utils";
import {format} from "date-fns";
import {Calendar} from "@/components/ui/calendar";
import {useToast} from "@/hooks/use-toast";
import {Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList} from "@/components/ui/command";
import DonationsList from "@/app/[locale]/(dashboard)/finances/donations-list";
import {PermissionGuard} from "@/components/auth/permission-guard";
import ChurchField from "@/components/forms/ChurchField";


interface Props {
  setReload: Dispatch<SetStateAction<number>>
}

interface Campaign {
  id: number
  name: string
  description: string
  goal: number
  startDate: Date
  endDate: Date
  categoryId: number
  percentage: string
  totalDonations: number
  totalCollected: string
  churchId: number
  createdAt: Date
  updatedAt: Date
}

const campaignSchemaComplete = campaignSchema.refine((data) => data.endDate > data.startDate, {
  message: "La fecha de fin debe ser mayor a la fecha de inicio",
  path: ["endDate"],
})

function DonationsContent({setReload}: Props) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null)
  const [categories, setCategories] = useState<{
    name: string
    id: number
    color: string
    visible: boolean
  }[]>([])

  const [campaigns, setCampaigns] = useState<Campaign[]>([])
  const [reload, setReloadState] = useState(0)
  const {toast} = useToast()

  const form = useForm<CampaignFormData>({
    resolver: zodResolver(campaignSchemaComplete),
    defaultValues: {
      name: "",
      description: "",
      goal: "",
      startDate: new Date(),
      endDate: new Date(),
      churchId: null,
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

  const fetchCampaigns = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        perPage: "100",
      })
      const response = await fetch(`/api/finances/donations/campaigns?${params}`)
      if (!response.ok) {
        throw new Error('Error al obtener las campañas de donaciones')
      }
      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }
      setCampaigns(data.data || [])
    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al obtener las campañas de donaciones',
        variant: 'destructive',
      })

    } finally {
      setLoading(false)
    }
  }

  const onSubmit = async (data: CampaignFormData) => {
    try {
      setLoading(true)
      if (!selectedCampaign) {
        const response = await fetch('/api/finances/donations/campaigns', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          throw new Error('Error al crear la campaña');
        }

        const result = await response.json();
        if (result.error) {
          throw new Error(result.error);
        }
        await fetchCampaigns()
        form.reset()
      } else {
        const response = await fetch(`/api/finances/donations/campaigns/${selectedCampaign.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        });
        if (!response.ok) {
          throw new Error('Error al actualizar la campaña');
        }

        const result = await response.json();
        if (result.error) {
          throw new Error(result.error);
        }
        await fetchCampaigns()
        form.reset()
      }

    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al crear la campaña',
        variant: 'destructive',
      })
    } finally {
      setIsDialogOpen(false)
      setReload((prev) => prev + 1)
      setLoading(false)

      toast({
        title: 'Campaña creada',
        description: 'La campaña se ha creado correctamente.',
        variant: 'default',
      })
    }
  }

  const handleEditCampaign = (campaign: Campaign) => {
    setSelectedCampaign(campaign);
    form.reset({
      name: campaign.name,
      description: campaign.description,
      goal: campaign.goal.toString(),
      startDate: new Date(campaign.startDate),
      endDate: new Date(campaign.endDate),
      categoryId: campaign.categoryId,
      churchId: campaign.churchId,
    });
    setIsDialogOpen(true);
  }

  useEffect(() => {
    fetchCategories()
  }, []);

  useEffect(() => {
    fetchCampaigns()
  }, [reload]);

  const percentageClass = (percentage: string) => {
    const value = Number.parseInt(percentage)
    if (value >= 0 && value < 20) {
      return "bg-red-500"
    } else if (value >= 20 && value < 40) {
      return "bg-yellow-500"
    } else if (value >= 40 && value < 60) {
      return "bg-green-500"
    } else if (value >= 60 && value < 80) {
      return "bg-blue-500"
    } else if (value >= 80 && value < 100) {
      return "bg-lime-500"
    } else if (value >= 100) {
      return "bg-green-500"
    }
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
                <DialogTitle>{selectedCampaign ? `Editar: ${selectedCampaign.name}` : "Crear Nueva Campaña"}</DialogTitle>
                <DialogDescription>
                  {selectedCampaign
                    ? "Actualiza los datos campaña"
                    : "Configura una nueva campaña de donaciones para la iglesia."}
                </DialogDescription>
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
                                <Link className="text-sm underline" href="/finances/donation-categories">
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
                    <div className="space-y-2">
                      <ChurchField form={form} name="churchId" label="Selecione un iglesia" />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={form.formState.isSubmitting}>
                      {form.formState.isSubmitting
                        ? "Guardando..."
                        : selectedCampaign
                          ? "Actualizar Campaña"
                          : "Crear Campaña"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {loading && (
        <LoaderCircle className="mr-3 size-5 animate-spin"/>
      )}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {campaigns.map((campaign) => (
          <Card key={campaign.id} className="hover:shadow-lg transition-shadow duration-200">
            <CardHeader className="flex justify-between items-start flex-row">
              <div className="w-full">
                <CardTitle className="text-lg">{campaign.name}</CardTitle>
                <CardDescription>Meta: {formatPrice(campaign.goal)}</CardDescription>
              </div>
              <div>
                <Button variant="link" className="hover:border-b p-0 m-0 mt-0 justify-end"
                        onClick={() => handleEditCampaign(campaign)}>
                  <Pencil className="h-4 w-4 "/>
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progreso</span>
                  <span>{campaign.percentage}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className={cn("rounded-full h-2", percentageClass(campaign.percentage))}
                       style={{width: `${parseFloat(campaign.percentage) > 100 ? '100' : campaign.percentage}%`}}></div>
                </div>
                <div className="flex justify-between items-center mt-4">
                  <div>
                    <p
                      className={cn("text-2xl font-bold", campaign.totalDonations ? "text-green-600" : "text-red-600")}>{formatPrice(campaign.totalCollected)}</p>
                    <p className="text-xs text-muted-foreground">Recaudado</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{campaign.totalDonations} donantes</p>
                    <p className="text-xs text-muted-foreground">Participantes</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}

      </div>
      {campaigns.length == 0 && (
        <div className="flex flex-col items-center justify-center h-52">
          <p className="text-sm">No hay campañas disponibles</p>
          <p className="text-muted-foreground text-sm">Crea una nueva campaña para comenzar a recaudar donaciones.</p>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Donantes</CardTitle>
          <CardDescription>Reconocimiento a nuestros principales colaboradores</CardDescription>
        </CardHeader>
        <CardContent>
          <DonationsList setReload={setReload} campaigns={campaigns} setReloadState={setReloadState}/>
        </CardContent>
      </Card>
    </>
  )
}

export default function Donations({setReload}: Props) {
  return (
    <PermissionGuard permissions={['view_donations']}>
      <DonationsContent setReload={setReload}/>
    </PermissionGuard>
  )
}