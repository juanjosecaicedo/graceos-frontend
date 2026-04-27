import {Dispatch, SetStateAction, useEffect, useState} from "react";
import type {ColumnDef} from "@tanstack/react-table";
import {DataTable} from "@/components/data-table";
import {PermissionGuard, usePermissions} from "@/components/auth/permission-guard";
import {
  Dialog,
  DialogContent,
  DialogDescription, DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {CalendarIcon, Check, ChevronsUpDown, Plus} from "lucide-react";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {DonationFormData, donationSchema} from "@/lib/validations";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {Input} from "@/components/ui/input";
import {useToast} from "@/hooks/use-toast";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {cn, formatPrice} from "@/lib/utils";
import {Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList} from "@/components/ui/command";
import {Calendar} from "@/components/ui/calendar";
import {format} from "date-fns";
import {Avatar, AvatarFallback} from "@/components/ui/avatar";
import {Textarea} from "@/components/ui/textarea";

interface Donation {
  id: number
  campaignId: number
  amount: number,
  memberId?: number
  donor: string
  date: string
  campaign: {
    id: number
    name: string
    color: string
  }
  member?: {
    id: number
    firstName: string
    lastName: string
    color: string
    email: string
  }
  category: {
    id: number
    name: string
    color: string
  }
  note: string
  createdAt: string
  updatedAt: string
}

interface Member {
  id: number
  firstName: string
  lastName: string
  email: string
  color: string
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
  createdAt: Date
  updatedAt: Date
}

interface PaymentMethod {
  id: number
  name: string
}

interface Props {
  setReload: Dispatch<SetStateAction<number>>
  campaigns: Campaign[]
  setReloadState: Dispatch<SetStateAction<number>>
}

export default function DonationsList({setReload, campaigns, setReloadState}: Props) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [donations, setDonations] = useState<Donation[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalDonations, setTotalDonations] = useState(0)
  const [members, setMembers] = useState<Member[]>([])
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null)
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const permissions = usePermissions()
  const canEdit = permissions.hasPermission('edit_donations')
  const canDelete = permissions.hasPermission('delete_donations')

  const {toast} = useToast()
  const columns: ColumnDef<Donation>[] = [
    {
      accessorKey: 'campaign',
      header: 'Campaña',
      cell: ({row}) => {
        const {campaign} = row.original
        return (
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500">
              {campaign ? campaign.name : 'Sin campaña'}
            </span>
          </div>
        )
      }
    },
    {
      accessorKey: 'category',
      header: 'Categoría',
      cell: ({row}) => {
        const {category} = row.original
        return (
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full" style={{
              backgroundColor: category?.color || '#ccc'
            }}></span>
            <span className="text-sm text-gray-500">
              {category ? category.name : 'Sin categoría'}
            </span>
          </div>
        )
      }
    },
    {
      accessorKey: 'date',
      header: 'Fecha',
      cell: ({row}) => {
        const {date} = row.original
        return (
          <span className="text-sm text-gray-500">
            {new Date(date).toLocaleDateString('es-ES', {
              year: 'numeric',
              month: '2-digit',
              day: '2-digit',
            })}
          </span>
        )
      }
    },
    {
      accessorKey: 'donor',
      header: 'Donante',
      cell: ({row}) => {
        const {donor, member} = row.original
        if (member) {
          return (
            <div className="flex gap-2">
              <Avatar>
                <AvatarFallback style={{
                  backgroundColor: member.color || "#ccc",
                }}>
                  {member.firstName[0]}
                  {member.lastName[0]}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">
                  {member.firstName} {member.lastName}
                </div>
                <div className="text-xs text-gray-500">
                  {member.email}
                </div>
              </div>
            </div>
          )
        } else {
          return (
            <span className="text-sm font-medium">{donor}</span>
          )
        }
      }
    },
    {
      accessorKey: 'amount',
      header: 'Monto',
      cell: ({row}) => {
        const {amount} = row.original
        return (
          <span className="font-medium text-green-600">
            +{formatPrice(amount)}
          </span>
        )
      }
    },
    {
      accessorKey: 'metadata',
      header: 'Metadatos',
      cell: ({row}) => {
        const {createdAt, updatedAt} = row.original
        return (
          <div className="text-xs text-gray-500">
            <div>Creado: {new Date(createdAt).toLocaleDateString('es-ES')}</div>
            <div>Actualizado: {new Date(updatedAt).toLocaleDateString('es-ES')}</div>
          </div>
        )
      }
    }
  ]

  const fetchDonations = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        perPage: pageSize.toString(),
        page: currentPage.toString(),
        search: searchTerm,
      })
      const response = await fetch(`/api/finances/donations?${params}`)
      if (!response.ok) {
        throw new Error('Error al obtener las donaciones')
      }
      const data = await response.json()
      setDonations(data.data || [])
      setTotalDonations(data.total || 0)
      setCurrentPage(data.page || 1)
      setPageSize(data.perPage || 10)
      setReload(Math.random())
      setReloadState(Math.random())
    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al obtener los donaciones',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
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

    } finally {

    }
  }

  const fetchPaymentMethods = async () => {
    try {
      const params = new URLSearchParams({
        perPage: "100"
      })
      const response = await fetch(`/api/payment-methods?${params}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      if (!response.ok) {
        throw new Error('Error al obtener los métodos de pago')
      }
      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }
      setPaymentMethods(data.data || [])
    } catch (e) {


    } finally {

    }
  }

  useEffect(() => {
    fetchDonations()
  }, [currentPage, pageSize, searchTerm]);

  useEffect(() => {
    fetchMembers()
    fetchPaymentMethods()
  }, []);


  const form = useForm({
    resolver: zodResolver(donationSchema),
    defaultValues: {
      amount: '',
      donor: '',
      note: '',
      date: new Date(),// Default to today
    }
  })

  const onSubmit = async (data: DonationFormData) => {
    try {
      setLoading(true)
      if (!selectedDonation) {
        const response = await fetch('/api/finances/donations', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        })
        if (!response.ok) {
          throw new Error('Error al crear el ingreso')
        }

        await fetchDonations()
        form.reset()

      } else {
        const response = await fetch(`/api/finances/donations/${selectedDonation.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        })
        if (!response.ok) {
          throw new Error('Error al actualizar el donativo')
        }
        const json = await response.json()
        if (json.error) {
          throw new Error(json.error)
        }

        await fetchDonations()
        form.reset()
      }

    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al guardar donativo',
        variant: 'destructive',
      })
    } finally {
      setIsDialogOpen(false)
      setSelectedDonation(null)
      setLoading(false)
    }

  }

  const handleEdit = (donation: Donation) => {
    setSelectedDonation(donation)
    form.reset({
      amount: donation.amount.toString(),
      donor: donation.donor,
      date: new Date(donation.date),
      campaignId: donation.campaignId,
      memberId: donation.memberId,
      note: donation.note,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string | number) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/finances/donations/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      if (!response.ok) {
        throw new Error('Error al eliminar el donativo')
      }

      toast({
        title: 'Donativo eliminado',
        description: 'El donativo se ha eliminado correctamente.',
        variant: 'default',
      })

      await fetchDonations()

    } catch (e) {

    } finally {
      setLoading(false)
      setSelectedDonation(null)
    }
  }


  return (
    <DataTable
      columns={columns}
      data={donations}
      searchKey="name"
      searchPlaceholder="Buscar por monto del ingreso..."
      filters={[]}
      loading={loading}
      onEdit={canEdit ? handleEdit : undefined}
      onDelete={canDelete ? handleDelete : undefined}
      onRefresh={fetchDonations}
      pagination={{
        page: currentPage,
        pageSize: pageSize,
        total: totalDonations,
        onPageChange: setCurrentPage,
        onPageSizeChange: (pageSize) => setPageSize(pageSize),
      }}
      toolbar={
        <PermissionGuard permissions={["create_donations"]}>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setSelectedDonation(null)
                  form.reset()
                }}
              >
                <Plus className="mr-2 h-4 w-4"/>
                Nuevo Donativo
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{selectedDonation ? "Editar Donativo" : "Crear Nuevo Donativo"}</DialogTitle>
                <DialogDescription>
                  {selectedDonation
                    ? "Actualiza los datos del Donativo."
                    : "Ingresa los datos del nuevo Donativo"}
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                    <FormField
                      control={form.control}
                      name="campaignId"
                      render={({field}) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Campaña</FormLabel>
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
                                    ? campaigns.find(
                                      (campaign) => campaign.id === field.value
                                    )?.name
                                    : "Seleccionar Campaña"}
                                  <ChevronsUpDown className="opacity-50"/>
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-[220px] p-0">
                              <Command>
                                <CommandInput
                                  placeholder="Buscar campaña..."
                                  className="h-9"
                                />
                                <CommandList>
                                  <CommandEmpty>
                                    No se encontraron campañas.
                                  </CommandEmpty>
                                  <CommandGroup>
                                    {campaigns.map((campaign) => (
                                      <CommandItem
                                        value={campaign.name}
                                        key={campaign.id}
                                        onSelect={() => {
                                          form.setValue("campaignId", campaign.id)
                                        }}
                                      >
                                        {campaign.name}
                                        <Check
                                          className={cn(
                                            "ml-auto",
                                            campaign.id === field.value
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
                          <FormMessage/>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="date"
                      render={({field}) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Fecha</FormLabel>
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
                                    format(field.value, "yyyy-MM-dd")
                                  ) : (
                                    <span>Pick a date</span>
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

                  <div className="mt-3 border border-1 border-gray-200 rounded-md p-2">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="donor"
                        render={({field}) => (
                          <FormItem>
                            <FormLabel>Donante</FormLabel>
                            <FormControl>
                              <Input placeholder="Nombre del donante" {...field} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="memberId"
                        render={({field}) => (
                          <FormItem className="flex flex-col justify-between">
                            <FormLabel>Miembro</FormLabel>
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
                                    <CommandEmpty>No framework found.</CommandEmpty>
                                    <CommandGroup>
                                      {members.map((member) => (
                                        <CommandItem
                                          value={member.firstName + " " + member.lastName}
                                          key={member.id}
                                          onSelect={() => {
                                            form.setValue("memberId", member.id)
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
                    {form.formState.errors.donor && (
                      <p className="mt-2 text-sm text-red-600">{form.formState.errors.donor.message}</p>
                    )}
                    <div className="mt-3 text-sm bg-yellow-100 rounded-md p-2 text-yellow-950">
                      Ingrese el nombre del donante o seleccione un miembro del sistema o ingresa un nuevo miembro.
                    </div>
                  </div>
                  <div className="mt-2">
                    <FormField
                      control={form.control}
                      name="amount"
                      render={({field}) => (
                        <FormItem>
                          <FormLabel>Monto</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="0.00"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage/>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="mt-3">
                    <FormField
                      control={form.control}
                      name="paymentMethodId"
                      render={({field}) => (
                        <FormItem className="flex flex-col">
                          <FormLabel>Metodo de Pago</FormLabel>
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
                                    ? campaigns.find(
                                      (campaign) => campaign.id === field.value
                                    )?.name
                                    : "Seleccionar Metodo de Pago"}
                                  <ChevronsUpDown className="opacity-50"/>
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-[220px] p-0">
                              <Command>
                                <CommandInput
                                  placeholder="Buscar campaña..."
                                  className="h-9"
                                />
                                <CommandList>
                                  <CommandEmpty>
                                    No se encontraron metodos de pago.
                                  </CommandEmpty>
                                  <CommandGroup>
                                    {paymentMethods.map((paymentMethod) => (
                                      <CommandItem
                                        value={paymentMethod.name}
                                        key={paymentMethod.id}
                                        onSelect={() => {
                                          form.setValue("paymentMethodId", paymentMethod.id)
                                        }}
                                      >
                                        {paymentMethod.name}
                                        <Check
                                          className={cn(
                                            "ml-auto",
                                            paymentMethod.id === field.value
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
                          <FormMessage/>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="mt-2">
                    <FormField
                      control={form.control}
                      name="note"
                      render={({field}) => (
                        <FormItem>
                          <FormLabel>Nota</FormLabel>
                          <FormControl>
                            <Textarea

                              {...field}
                            />
                          </FormControl>
                          <FormMessage/>
                        </FormItem>
                      )}
                    />
                  </div>
                  <DialogFooter className="mt-5">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" className="ml-2">
                      {form.formState.isSubmitting
                        ? "Guardando..."
                        : selectedDonation
                          ? "Actualizar Donativo"
                          : "Crear Donativo"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </PermissionGuard>
      }
      enableSelection={false}
      enableSorting={true}
      emptyMessage="No se encontraron donaciones."
      showConfirmOnDelete={true}
    />
  )
}