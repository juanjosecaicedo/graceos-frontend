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
import {IncomeFormData, incomeSchema} from "@/lib/validations";
import Link from "next/link";
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from "@/components/ui/form";
import {Input} from "@/components/ui/input";
import {useToast} from "@/hooks/use-toast";
import {Popover, PopoverContent, PopoverTrigger} from "@/components/ui/popover";
import {cn, formatPrice} from "@/lib/utils";
import {Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList} from "@/components/ui/command";
import {Calendar} from "@/components/ui/calendar";
import {format} from "date-fns";
import {Avatar, AvatarFallback} from "@/components/ui/avatar";

interface Income {
  id: number
  categoryId: number
  name: string
  amount: number,
  memberId?: number
  donor: string
  date: string
  category: {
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

interface Props {
  setReload: Dispatch<SetStateAction<number>>
}

function IncomesContent({setReload}: Props) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [incomes, setIncomes] = useState<Income[]>([])
  const [incomeCategories, setIncomeCategories] = useState<{ id: number, name: string }[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [totalIncomes, setTotalIncomes] = useState(0)
  const [members, setMembers] = useState<Member[]>([])
  const [selectedIncome, setSelectedIncome] = useState<Income | null>(null)
  const permissions = usePermissions()
  const canEdit = permissions.hasPermission('edit_incomes')
  const canDelete = permissions.hasPermission('delete_incomes')

  const {toast} = useToast()
  const columns: ColumnDef<Income>[] = [
    {
      accessorKey: 'name',
      header: 'Nombre del Ingreso',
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
        return (
          <span className="text-sm text-gray-500">
            {new Date(row.getValue('date')).toLocaleDateString('es-ES', {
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

  const fetchIncomes = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        perPage: pageSize.toString(),
        page: currentPage.toString(),
        search: searchTerm,
      })
      const response = await fetch(`/api/finances/incomes?${params}`)
      if (!response.ok) {
        throw new Error('Error al obtener los ingresos')
      }
      const data = await response.json()
      setIncomes(data.data || [])
      setTotalIncomes(data.total || 0)
      setCurrentPage(data.page || 1)
      setPageSize(data.perPage || 10)
      setReload(Math.random())
    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al obtener los ingresos',
        variant: 'destructive',
      })
    } finally {
      setLoading(false)
    }
  }

  const fetchIncomeCategories = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams({
        perPage: "100",
      })

      const response = await fetch(`/api/finances/incomes/categories?${params}`)
      if (!response.ok) {
        throw new Error('Error al obtener las categorías de ingresos')
      }
      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }
      setIncomeCategories(data.data)
    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al obtener las categorías de ingresos',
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

  useEffect(() => {
    fetchIncomes()
  }, [currentPage, pageSize, searchTerm]);

  useEffect(() => {
    fetchIncomeCategories()
    fetchMembers()
  }, []);


  const form = useForm({
    resolver: zodResolver(incomeSchema),
    defaultValues: {
      name: '',
      amount: '',
      donor: '',
      date: new Date(),// Default to today
    }
  })

  const onSubmit = async (data: IncomeFormData) => {
    try {
      setLoading(true)
      if (!selectedIncome) {
        const response = await fetch('/api/finances/incomes', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        })
        if (!response.ok) {
          throw new Error('Error al crear el ingreso')
        }

        await fetchIncomes()
        form.reset()

      } else {
        const response = await fetch(`/api/finances/incomes/${selectedIncome.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        })
        if (!response.ok) {
          throw new Error('Error al actualizar el ingreso')
        }

        await fetchIncomes()
        form.reset()
      }

    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al guardar el ingreso',
        variant: 'destructive',
      })
    } finally {
      setIsDialogOpen(false)
      setSelectedIncome(null)
      setLoading(false)
    }

  }

  const handleEdit = (income: Income) => {
    setSelectedIncome(income)
    form.reset({
      name: income.name,
      amount: income.amount.toString(),
      donor: income.donor,
      date: new Date(income.date),
      categoryId: income.categoryId,
      memberId: income.memberId,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string | number) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/finances/incomes/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        }
      })
      if (!response.ok) {
        throw new Error('Error al eliminar el ingreso')
      }

      toast({
        title: 'Ingreso eliminado',
        description: 'El ingreso se ha eliminado correctamente.',
        variant: 'default',
      })

      await fetchIncomes()

    } catch (e) {

    } finally {
      setLoading(false)
      setSelectedIncome(null)
    }
  }


  return (
    <DataTable
      columns={columns}
      data={incomes}
      searchKey="name"
      searchPlaceholder="Buscar por nombre del ingreso..."
      filters={[]}
      loading={loading}
      onEdit={canEdit ? handleEdit : undefined}
      onDelete={canDelete ? handleDelete : undefined}
      onRefresh={fetchIncomes}
      pagination={{
        page: currentPage,
        pageSize: pageSize,
        total: totalIncomes,
        onPageChange: setCurrentPage,
        onPageSizeChange: (pageSize) => setPageSize(pageSize),
      }}
      toolbar={
        <PermissionGuard permissions={["create_incomes"]}>
          <Button variant="link" asChild>
            <Link href="/finances/income-categories">Categorías de Ingresos</Link>
          </Button>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                onClick={() => {
                  setSelectedIncome(null)
                  form.reset()
                }}
              >
                <Plus className="mr-2 h-4 w-4"/>
                Nuevo Ingreso
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>{selectedIncome ? "Editar Ingreso" : "Crear Nuevo Ingreso"}</DialogTitle>
                <DialogDescription>
                  {selectedIncome
                    ? "Actualiza los datos del ingreso."
                    : "Ingresa los datos del nuevo ingreso"}
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <div className="">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({field}) => (
                        <FormItem>
                          <FormLabel>Nombre del Ingreso</FormLabel>
                          <FormControl>
                            <Input placeholder="Ingreso" {...field} />
                          </FormControl>
                          <FormMessage/>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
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
                                    ? incomeCategories.find(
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
                                    <Link href="/finances/income-categories">Crear categorias</Link>
                                  </CommandEmpty>
                                  <CommandGroup>
                                    {incomeCategories.map((category) => (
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
                      Es el nombre del donante o seleccione un miembro del sistema o ingresa un nuevo miembro.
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
                  <DialogFooter className="mt-5">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancelar
                    </Button>
                    <Button type="submit" className="ml-2">
                      {form.formState.isSubmitting
                        ? "Guardando..."
                        : selectedIncome
                          ? "Actualizar Ingreso"
                          : "Crear Ingreso"}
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
      emptyMessage="No se encontraron ingresos."
      showConfirmOnDelete={true}
    />
  )
}

export default function Incomes({setReload}: Props){
  return (
    <PermissionGuard permissions={["view_incomes"]}>
      <IncomesContent setReload={setReload} />
    </PermissionGuard>
  )
}