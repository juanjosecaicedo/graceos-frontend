'use client'

import { useEffect, useMemo, useState } from "react";
import { DataTable } from "@/components/data-table";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ExpenseFormData, expenseSchema } from "@/modules/expenses/validations";
import Link from "next/link";
import { useToast } from "@/hooks/use-toast";
import { clearPrice, handleGenericFilterChange } from "@/lib/utils";
import { Expense, Filters } from "@/modules/expenses/types/expenses";
import { useExpenses } from "../hooks/useExpensesQueries";
import { useExpensesMutations } from "../hooks/useExpensesMutations";
import { ExpenseStatsCards } from "./stats/expense-stats-cards";
import { expenseColumns } from "./expense-columns";
import { ExpenseFormDialog } from "./expense-form-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Send, MoreHorizontal } from "lucide-react";

import { useSettings } from "@/context/settings-context";


export default function ExpensesContent() {
  const { get } = useSettings();

  const billingSoftware = get<string>('finance_billing_software');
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

  const handleSendToSiigo = async (expense: Expense) => {
    try {
      const response = await fetch(`/api/finances/expenses/${expense.id}/send-siigo`, {
        method: 'POST',
      })
      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Error al enviar a Siigo')
      }

      toast({
        title: 'Éxito',
        description: 'Gasto enviado a Siigo correctamente',
      })
      refetch()
    } catch (e) {
      toast({
        title: 'Error',
        description: e instanceof Error ? e.message : 'Error desconocido al enviar a Siigo',
        variant: 'destructive',
      })
    }
  }

  const handleReset = () => {
    setSelectedExpense(null)
    form.reset({})
  }

  const isLoading = loadingExpenses || isLoadingExpensesMutations

  const customActions = (expense: Expense) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Acciones</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {billingSoftware === 'siigo' && (
          <DropdownMenuItem onClick={() => handleSendToSiigo(expense)}>
            <Send className="mr-2 h-4 w-4" />
            Enviar a Siigo
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )

  return (
    <>
      <ExpenseStatsCards />
      <DataTable
        columns={expenseColumns}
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
            <ExpenseFormDialog
              isOpen={isDialogOpen}
              onOpenChange={setIsDialogOpen}
              form={form}
              onSubmit={onSubmit}
              selectedExpense={selectedExpense}
              onReset={handleReset}
              expenseCategories={expenseCategories}
            />
          </PermissionGuard>
        }
        actions={customActions}
        enableSelection={false}
        enableSorting={true}
        emptyMessage="No se encontraron gastos."
        showConfirmOnDelete={true}
      />
    </>
  )
}