import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toast } from "@/lib/toast"
import { clearPrice } from "@/lib/utils"
import type { TFunction } from "@/context/i18n-context"
import { useTableUrlState } from "@/hooks/use-table-url-state"
import { IncomeFormData, getIncomeSchema } from "@/modules/incomes/validations"
import { Filters, IncomeResource } from "@/modules/incomes/types/incomes"
import { IncomesApi } from "@/modules/incomes/api-client/incomes"
import { useIncomes } from "@/modules/incomes/hooks/useIncomeQueries"
import { useIncomesMutations } from "@/modules/incomes/hooks/useIncomesMutations"
import { useIncomeCategories } from "@/modules/income-categories/hooks/useIncomeCategoriesQueries"

const INCOMES_TABLE_SCHEMA = { church_id: { type: "number" } } as const

export function useIncomesContentState(t: TFunction) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [selectedIncome, setSelectedIncome] = useState<IncomeResource | null>(null)
  const [siigoTargetIncome, setSiigoTargetIncome] = useState<IncomeResource | null>(null)
  const [sendingSiigo, setSendingSiigo] = useState(false)

  const urlState = useTableUrlState({ schema: INCOMES_TABLE_SCHEMA, defaultPage: 1, defaultPageSize: 10 })
  const filtersData: Filters = useMemo(
    () => ({ search: urlState.search, page: urlState.page, perPage: urlState.perPage, church_id: urlState.filters.church_id }),
    [urlState.search, urlState.page, urlState.perPage, urlState.filters.church_id]
  )

  const { data, isLoading: incomesLoading, refetch } = useIncomes(filtersData)
  const { data: categoriesData } = useIncomeCategories({ perPage: 100 })
  const incomeCategories = useMemo(
    () => (categoriesData?.data ?? []).map((c) => ({ id: Number(c.id), name: c.attributes.name })),
    [categoriesData]
  )
  const { create, update, destroy, isLoading } = useIncomesMutations()
  const schema = useMemo(() => getIncomeSchema(t), [t])

  const form = useForm<IncomeFormData>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", amount: 0, donor: "", date: new Date() },
  })

  const onSubmit = async (formData: IncomeFormData) => {
    const opts = { onSuccess: () => { form.reset(); setIsDialogOpen(false); setSelectedIncome(null) } }
    if (!selectedIncome) create.mutate(formData, opts)
    else update.mutate({ id: selectedIncome.id, ...formData }, opts)
  }

  const handleEdit = (income: IncomeResource) => {
    setSelectedIncome(income)
    form.reset({
      name: income.attributes.name,
      amount: clearPrice(income.attributes.amount),
      donor: income.attributes.donor ?? "",
      date: new Date(income.attributes.date),
      categoryId: income.attributes.category_id,
      memberId: income.attributes.member_id ?? undefined,
      churchId: income.attributes.church_id,
    })
    setIsDialogOpen(true)
  }

  const handleSendToSiigo = async (identification: string) => {
    if (!siigoTargetIncome) return
    setSendingSiigo(true)
    try {
      await IncomesApi.sendToSiigo(siigoTargetIncome.id, { customer_identification: identification })
      toast.success(t("incomes.messages.siigo_send_success"))
      refetch()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("incomes.messages.siigo_send_error"))
      throw e
    } finally {
      setSendingSiigo(false)
    }
  }

  return {
    isDialogOpen, setIsDialogOpen, selectedIncome, setSelectedIncome,
    siigoTargetIncome, setSiigoTargetIncome, sendingSiigo,
    filtersData, urlState, data, incomeCategories,
    isLoading: incomesLoading || isLoading,
    refetch, destroy, form, onSubmit, handleEdit, handleSendToSiigo,
  }
}

