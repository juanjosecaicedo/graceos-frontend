'use client'

import { useEffect, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import {
  Dialog,
  DialogContent,
  DialogDescription, DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown, Plus } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ExpenseFormData, expenseSchema } from "@/modules/expenses/validations";
import Link from "next/link";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { clearPrice, cn, formatPrice, handleGenericFilterChange } from "@/lib/utils";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import DateField from "@/components/forms/DateField";
import { Expense, Filters } from "@/modules/expenses/types/expenses";
import { useExpenses } from "../hooks/useExpensesQueries";
import { useExpensesMutations } from "../hooks/useExpensesMutations";
import PriceField from "@/components/forms/PriceField";
import { ExpenseStatsCards } from "./stats/expense-stats-cards";
import ChurchField from "@/components/forms/ChurchField";
import { Badge } from "@/components/ui/badge";

export default function ExpensesContent() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [expenseCategories, setExpenseCategories] = useState<{ id: number, name: string }[]>([])
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null)
  const permissions = usePermissions()
  const canEdit = permissions.hasPermission('edit_expenses')
  const canDelete = permissions.hasPermission('delete_expenses')

  const { toast } = useToast()

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    page: 1,
    perPage: 10,
  })

  const { data, isLoading: loadingExpenses, refetch } = useExpenses(filtersData)
  const expenses = useMemo(() => data?.data || [], [data])
  const pagination = useMemo(() => ({
    page: data?.page || 1,
    pageSize: data?.perPage || 10,
    total: data?.total || 0,
  }), [data])

  const { create, update, destroy, isLoading: isLoadingExpensesMutations } = useExpensesMutations()


  const columns: ColumnDef<Expense>[] = [
    {
      accessorKey: 'name',
      header: 'Nombre del Gasto',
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
      accessorKey: 'amount',
      header: 'Monto',
      cell: ({ row }) => {
        const { amount } = row.original
        return (
          <span className="font-medium text-red-600">
            -{formatPrice(amount)}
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
            <div>Actualizado: {new Date(updatedAt).toLocaleDateString('es-ES')}</div>
          </div>
        )
      }
    }
  ]

  const fetchExpenseCategories = async () => {
    try {
      const params = new URLSearchParams({
        perPage: "100",
      })

      const response = await fetch(`/api/finances/expenses/categories?${params}`)
      if (!response.ok) {
        throw new Error('Error al obtener las categorías de gastos')
      }
      const data = await response.json()
      if (data.error) {
        throw new Error(data.error)
      }
      setExpenseCategories(data.data)
    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al obtener las categorías de gastos',
        variant: 'destructive',
      })
    } finally {
    }
  }

  useEffect(() => {
    fetchExpenseCategories()
  }, []);


  const form = useForm({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      name: '',
      amount: 0,
      date: new Date(),// Default to today
    }
  })

  const onSubmit = async (data: ExpenseFormData) => {
    if (!selectedExpense) {
      create.mutateAsync(data)
    } else {
      update.mutateAsync({
        id: selectedExpense.id,
        ...data
      })
    }

    form.reset()
    setIsDialogOpen(false)
    setSelectedExpense(null)
  }

  const handleEdit = (expense: Expense) => {
    setSelectedExpense(expense)
    form.reset({
      name: expense.name,
      amount: clearPrice(expense.amount),
      date: new Date(expense.date),
      categoryId: expense.categoryId,
      churchId: expense.churchId,
    })
    setIsDialogOpen(true)
  }

  const handleDelete = async (id: string | number) => {
    destroy.mutateAsync(id)
    refetch()
  }

  const isLoading = loadingExpenses || isLoadingExpensesMutations

  return (
    <>
      <ExpenseStatsCards />
      <DataTable
        columns={columns}
        data={expenses}
        searchKey="name"
        searchPlaceholder="Buscar por nombre del gasto..."
        filters={[]}
        loading={isLoading}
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
          <PermissionGuard permissions={["create_expenses"]}>
            <Button variant="link" asChild>
              <Link href="/finances/expense-categories">Categorías de Gastos</Link>
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  onClick={() => {
                    setSelectedExpense(null)
                    form.reset({})
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Nuevo Gasto
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>{selectedExpense ? "Editar Gasto" : "Crear Nuevo Gasto"}</DialogTitle>
                  <DialogDescription>
                    {selectedExpense
                      ? "Actualiza los datos del gasto."
                      : "Ingresa los datos del nuevo gasto."}
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)}>
                    <div className="">
                      <div className="mt-2">
                        <ChurchField form={form} name="churchId" label="Iglesia" placeholder={"Seleccionar Iglesia"} />
                      </div>
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nombre del Gasto</FormLabel>
                            <FormControl>
                              <Input placeholder="Gasto" {...field} />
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
                                      ? expenseCategories.find(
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
                                    </CommandEmpty>
                                    <CommandGroup>
                                      {expenseCategories.map((category) => (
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
                            {expenseCategories.length === 0 && (
                              <Link className="text-sm underline" href="/finances/expense-categories">
                                Crear categoria
                              </Link>
                            )}
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <DateField form={form} name="date" label="Fecha" placeholder="Selecione una fecha" />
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
                          : selectedExpense
                            ? "Actualizar Gasto"
                            : "Crear Gasto"}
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
        emptyMessage="No se encontraron gastos."
        showConfirmOnDelete={true}
      />
    </>
  )
}