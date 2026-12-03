import { useMutation, useQueryClient } from "@tanstack/react-query"
import { IncomesApi } from "@/modules/incomes/api-client/incomes"
import { ApiError } from "@/types/Api"
import type { IncomeResource, CreateBulkData } from "@/modules/incomes/types/incomes"
import type { IncomeFormData, IncomeMultipleFormData } from "@/modules/incomes/validations"
import { toast } from "@/lib/toast"
import { format } from "date-fns"
import { useTranslation } from "@/context/i18n-context"

type UpdatePayload = Partial<IncomeFormData> & { id: string | number }

export const useIncomesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<{ data: IncomeResource }, ApiError, IncomeFormData>({
    mutationFn: (f) =>
      IncomesApi.create({
        name: f.name,
        amount: f.amount,
        donor: f.donor,
        date: format(new Date(f.date), "yyyy-MM-dd"),
        category_id: f.categoryId,
        member_id: f.memberId,
        church_id: f.churchId,
      }),
    onError: (err) => toast.error(t("incomes.messages.create_error"), { description: err.message }),
    onSuccess: (_data, f) => {
      toast.success(t("incomes.messages.create_success"), { description: t("incomes.messages.name_desc", { name: f.name }) })
      queryClient.invalidateQueries({ queryKey: ["incomes"] })
    },
  })

  const createMultiple = useMutation<{ data: IncomeResource[] }, ApiError, IncomeMultipleFormData>({
    mutationFn: (f) => {
      const payload: CreateBulkData = {
        name: f.name,
        church_id: f.churchId,
        category_id: f.categoryId,
        incomes: f.incomes.map((i) => ({ donor: i.donor, member_id: i.memberId, amount: i.amount, date: format(new Date(i.date), "yyyy-MM-dd") })),
      }
      return IncomesApi.createBulk(payload)
    },
    onError: (err) => toast.error(t("incomes.messages.bulk_create_error"), { description: err.message }),
    onSuccess: (data) => {
      toast.success(t("incomes.messages.bulk_create_success"), {
        description: t("incomes.messages.bulk_create_success_desc", { count: data.data.length }),
      })
      queryClient.invalidateQueries({ queryKey: ["incomes"] })
    },
  })

  const update = useMutation<{ data: IncomeResource }, ApiError, UpdatePayload>({
    mutationFn: ({ id, ...f }) =>
      IncomesApi.update(id, {
        ...(f.name && { name: f.name }),
        ...(f.amount !== undefined && { amount: f.amount }),
        ...(f.donor !== undefined && { donor: f.donor }),
        ...(f.date && { date: format(new Date(f.date), "yyyy-MM-dd") }),
        ...(f.categoryId !== undefined && { category_id: f.categoryId }),
        ...(f.memberId !== undefined && { member_id: f.memberId }),
        ...(f.churchId !== undefined && { church_id: f.churchId }),
      }),
    onError: (err) => toast.error(t("incomes.messages.update_error"), { description: err.message }),
    onSuccess: (_data, f) => {
      toast.success(t("incomes.messages.update_success"), { description: t("incomes.messages.name_desc", { name: f.name ?? "" }) })
      queryClient.invalidateQueries({ queryKey: ["incomes"] })
    },
  })

  const destroy = useMutation<void, ApiError, string | number>({
    mutationFn: (id) => IncomesApi.delete(id),
    onError: (err) => toast.error(t("incomes.messages.delete_error"), { description: err.message }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incomes"] })
      toast.success(t("incomes.messages.delete_success"))
    },
  })

  return {
    create,
    createMultiple,
    update,
    destroy,
    isLoading: create.isPending || update.isPending || destroy.isPending || createMultiple.isPending,
  }
}
