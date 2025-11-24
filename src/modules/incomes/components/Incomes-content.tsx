import { useEffect, useMemo, useState } from "react";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { useToast } from "@/hooks/use-toast";
import type { ColumnDef } from "@tanstack/react-table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { clearPrice, cn, formatPrice, handleGenericFilterChange } from "@/lib/utils";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IncomeFormData, incomeSchema } from "@/modules/incomes/validations";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription, DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import DateField from "@/components/forms/DateField";
import MemberField from "@/components/forms/MemberField";
import { Filters, Income } from "@/modules/incomes/types/incomes"
import { useIncomes } from "@/modules/incomes/hooks/useIncomeQueries";
import { useIncomesMutations } from "@/modules/incomes/hooks/useIncomesMutations";
import { es } from "date-fns/locale";
import { formatDistanceToNow } from "date-fns";
import FormMultiple from "./form-multiple";
import { IncomeStatsCards } from "./stats/income-stats-cards";
import { Badge } from "@/components/ui/badge";
import ChurchField from "@/components/forms/ChurchField";
import PriceField from "@/components/forms/PriceField";

export default function IncomesContent() {

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [incomeCategories, setIncomeCategories] = useState<{ id: number, name: string }[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [selectedIncome, setSelectedIncome] = useState<Income | null>(null)
  const permissions = usePermissions()
  const canEdit = permissions.hasPermission('edit_incomes')
  const canDelete = permissions.hasPermission('delete_incomes')

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    page: 1,
    perPage: 10,
  })

  const { data, isLoading: incomesLoading, refetch } = useIncomes(filtersData)
  const incomes = useMemo(() => data?.data || [], [data])
  const pagination = useMemo(() => ({
    page: data?.page || 1,
    pageSize: data?.perPage || 10,
    total: data?.total || 0,
  }), [incomes])

  const { create, update, destroy, isLoading } = useIncomesMutations()


  const { toast } = useToast()
  const columns: ColumnDef<Income>[] = [
    {
      accessorKey: 'name',
      header: 'Nombre del Ingreso',
    },
    {
      accessorKey: 'category',
      header: 'Categoría',
      cell: ({ row }) => {
        const { category } = row.original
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
      cell: ({ row }) => {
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
      cell: ({ row }) => {
        const { donor, member } = row.original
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
      cell: ({ row }) => {
        const { amount } = row.original
        return (
          <span className="font-medium text-green-600">
            +{formatPrice(amount)}
          </span>
        )
      }
    },
    {
      accessorKey: 'church',
      header: 'Iglesia',
      cell: ({ row }) => {
        const { church } = row.original
        return (
          <Badge variant="outline" >
            {church?.name}
          </Badge>
        )
      }
    },
    {
      accessorKey: 'metadata',
      header: 'Metadatos',
      cell: ({ row }) => {
        const { createdAt, updatedAt } = row.original
        return (
          <div className="text-xs text-gray-500">
            <div>Creado: {new Date(createdAt).toLocaleDateString('es-ES')}</div>
            <div>Actualizado: {formatDistanceToNow(new Date(updatedAt), { locale: es, addSuffix: true })}</div>
          </div>
        )
      }
    }
  ]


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


  useEffect(() => {
    fetchIncomeCategories()

  }, []);


  const form = useForm({
    resolver: zodResolver(incomeSchema),
    defaultValues: {
      name: '',
      amount: 0,
      donor: '',
      date: new Date(),// Default to today
    }
  })

  const onSubmit = async (data: IncomeFormData) => {
    try {
      setLoading(true)
      if (!selectedIncome) {
        create.mutate(data)

      } else {
        update.mutate({
          id: selectedIncome.id,
          ...data
        })
      }
      form.reset()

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
      amount: clearPrice(income.amount),
      donor: income.donor,
      date: new Date(income.date),
      categoryId: income.categoryId,
      memberId: income.memberId,
      churchId: income.churchId,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string | number) => {
    destroy.mutate(id)
    setSelectedIncome(null)
  }
  const isLoadingData = incomesLoading || loading

  return (
    <div>
      <IncomeStatsCards />
      <DataTable
        columns={columns}
        data={incomes}
        searchKey="name"
        searchPlaceholder="Buscar por nombre del ingreso..."
        filters={[]}
        loading={isLoadingData}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onRefresh={refetch}
        pagination={{
          ...pagination,
          onPageChange: (page) => {
            handleGenericFilterChange('page', page, setFiltersData)
          },
          onPageSizeChange: (pageSize) => {
            handleGenericFilterChange('perPage', pageSize, setFiltersData)
          }
        }}
        onChangeChurch={(churchId) => {
          handleGenericFilterChange('churchId', churchId, setFiltersData)
        }}
        toolbar={
          <PermissionGuard permissions={["create_incomes"]}>
            <Button variant="link" asChild>
              <Link href="/finances/income-categories">Categorías de Ingresos</Link>
            </Button>
            <FormMultiple />
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setSelectedIncome(null)
                    form.reset()
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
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
                    <div className="mt-2">
                      <ChurchField form={form} name="churchId" label="Iglesia" placeholder={"Seleccionar Iglesia"} />
                    </div>
                    <div className="">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nombre del Ingreso</FormLabel>
                            <FormControl>
                              <Input placeholder="Ingreso" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="categoryId"
                        render={({ field }) => (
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
                                    <ChevronsUpDown className="opacity-50" />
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
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <DateField form={form} name="date" label="Fecha" placeholder="Selecione una fecha" />
                    </div>

                    <div className="mt-3 border border-1 border-gray-200 rounded-md p-2">
                      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        <FormField
                          control={form.control}
                          name="donor"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Donante</FormLabel>
                              <FormControl>
                                <Input placeholder="Nombre del donante" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <div className="mt-2">
                          <MemberField
                            form={form}
                            name="memberId"
                            label="Miembro"
                            placeholder={"Seleccionar Miembro"}
                            churchId={form.watch("churchId")}
                          />
                        </div>
                      </div>
                      {form.formState.errors.donor && (
                        <p className="mt-2 text-sm text-red-600">{form.formState.errors.donor.message}</p>
                      )}
                      <div className="mt-3 text-sm bg-yellow-100 rounded-md p-2 text-yellow-950">
                        Ingrese el nombre del donante o seleccione un miembro del sistema o ingresa un nuevo miembro.
                      </div>
                    </div>
                    <div className="mt-2">
                      <PriceField
                        form={form}
                        name="amount"
                        label="Monto"
                        placeholder="0.00"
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
    </div>
  )
}

