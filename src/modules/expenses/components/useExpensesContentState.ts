import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "@/lib/toast"
import type { TFunction } from "@/context/i18n-context"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { ExpenseFormData, buildExpenseSchema } from "@/modules/expenses/validations"
import { ExpenseResource, Filters } from "@/modules/expenses/types/expenses"
import { ExpensesApi } from "@/modules/expenses/api-client/expenses"
import { useExpenses } from "../hooks/useExpensesQueries"
import { useExpensesMutations } from "../hooks/useExpensesMutations"
import { useExpenseCategories } from "@/modules/expense-categories/hooks/useExpenseCategoriesQueries"

const EXPENSES_TABLE_SCHEMA = { church_id: { type: "number" } } as const

export function useExpensesContentState(t: TFunction) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedExpense, setSelectedExpense] = useState<ExpenseResource | null>(null)
  const [siigoTargetExpense, setSiigoTargetExpense] = useState<ExpenseResource | null>(null)
  const [sendingSiigo, setSendingSiigo] = useState(false)
  const urlState = useTableUrlState({ schema: EXPENSES_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 10 })
  const filtersData: Filters = useMemo(() => ({
    search: urlState.search, page: urlState.page, perPage: urlState.perPage, church_id: urlState.filters.church_id,
  }), [urlState.search, urlState.page, urlState.perPage, urlState.filters.church_id])

  const { data, isLoading: loadingExpenses, refetch } = useExpenses(filtersData)
  const { data: categoriesData } = useExpenseCategories({ perPage: 100 })
  const expenseCategories = useMemo(
    () => categoriesData?.data.map((c) => ({ id: Number(c.id), name: c.attributes.name })) ?? [],
    [categoriesData]
  )
  const { create, update, destroy, isLoading: isMutating } = useExpensesMutations()

  const form = useForm<ExpenseFormData>({
    resolver: zodResolver(buildExpenseSchema(t)),
    defaultValues: { name: "", amount: 0, date: new Date() },
  })

  const onSubmit = async (formData: ExpenseFormData) => {
    if (!selectedExpense) create.mutate(formData)
    else update.mutate({ id: selectedExpense.id, ...formData })
    form.reset()
    setIsDialogOpen(false)
    setSelectedExpense(null)
  }

  const handleEdit = (expense: ExpenseResource) => {
    setSelectedExpense(expense)
    form.reset({
      name: expense.attributes.name,
      amount: Number(expense.attributes.amount),
      date: new Date(expense.attributes.date),
      categoryId: expense.attributes.category_id,
      churchId: expense.attributes.church_id,
    })
    setIsDialogOpen(true)
  }

  const handleSendToSiigo = async (identification: string) => {
    if (!siigoTargetExpense) return
    setSendingSiigo(true)
    try {
      await ExpensesApi.sendToSiigo(siigoTargetExpense.id, { supplier_identification: identification })
      toast.success(t("expenses.messages.siigo_send_success"))
      refetch()
    } catch (e) {
      toast.error(t("expenses.messages.siigo_send_error"), {
        description: e instanceof Error ? e.message : t("common.unknown_error"),
      })
      throw e
    } finally {
      setSendingSiigo(false)
    }
  }

  return {
    isDialogOpen,
    setIsDialogOpen,
    selectedExpense,
    setSelectedExpense,
    siigoTargetExpense,
    setSiigoTargetExpense,
    sendingSiigo,
    urlState,
    data,
    expenseCategories,
    isLoading: loadingExpenses || isMutating,
    refetch,
    destroy,
    form,
    onSubmit,
    handleEdit,
    handleSendToSiigo,
  }
}

