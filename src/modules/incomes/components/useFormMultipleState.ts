import { useId, useMemo, useState } from "react"
import { useForm, useFieldArray, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useIncomesMutations } from "@/modules/incomes/hooks/useIncomesMutations"
import { useIncomeCategories } from "@/modules/income-categories/hooks/useIncomeCategoriesQueries"
import { IncomeMultipleFormData, getIncomeMultipleSchema } from "@/modules/incomes/validations"
import type { TFunction } from "@/context/i18n-context"

export function useFormMultipleState(t: TFunction) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [categoryOpen, setCategoryOpen] = useState(false)
  const comboboxId = useId()
  const { createMultiple } = useIncomesMutations()

  const { data: categoriesData, isLoading: categoriesLoading } = useIncomeCategories(
    { perPage: 100 },
    { enabled: isDialogOpen }
  )
  const incomeCategories = useMemo(
    () => (categoriesData?.data ?? []).map((c) => ({ id: Number(c.id), name: c.attributes.name })),
    [categoriesData]
  )

  const schema = useMemo(() => getIncomeMultipleSchema(t), [t])
  const form = useForm<IncomeMultipleFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      churchId: undefined,
      categoryId: undefined,
      incomes: [{ donor: "", memberId: undefined, amount: 0, date: new Date() }],
    },
  })

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "incomes" })
  const watchedChurchId = useWatch({ control: form.control, name: "churchId" })

  const onSubmit = async (data: IncomeMultipleFormData) => {
    try {
      await createMultiple.mutateAsync(data)
      form.reset()
      setIsDialogOpen(false)
    } catch {
      // toast handled in mutation
    }
  }

  return {
    isDialogOpen,
    setIsDialogOpen,
    categoryOpen,
    setCategoryOpen,
    comboboxId,
    form,
    fields,
    append,
    remove,
    watchedChurchId,
    incomeCategories,
    categoriesLoading,
    onSubmit,
    isPending: createMultiple.isPending || form.formState.isSubmitting,
  }
}

