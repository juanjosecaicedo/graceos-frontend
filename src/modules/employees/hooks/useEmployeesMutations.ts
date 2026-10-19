import { useMutation, useQueryClient, QueryKey } from "@tanstack/react-query"
import { EmployeesApi } from "@/modules/employees/api-client/employees"
import { ApiError } from "@/types/Api"
import {
  EmployeeResource,
  EmployeesCollection,
  EmployeeCreateData,
  EmployeeUpdateData,
} from "@/modules/employees/types"
import { toast } from "sonner"
import { useTranslation } from "@/context/i18n-context"

type EmployeesListsContext = {
  previousLists: [QueryKey, EmployeesCollection | undefined][]
}

export const useEmployeesMutations = () => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const create = useMutation<
    { message: string; employee: EmployeeResource },
    ApiError,
    EmployeeCreateData
  >({
    mutationFn: (data) => EmployeesApi.create(data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("employees.messages.create_success"), {
        position: "top-right",
      })
      queryClient.invalidateQueries({ queryKey: ["employees"] })
    },
    onError: (error) => {
      toast.error(t("employees.messages.create_error"), {
        description: error.message,
        position: "top-right",
      })
    },
  })

  const update = useMutation<
    { message: string; employee: EmployeeResource },
    ApiError,
    EmployeeUpdateData,
    EmployeesListsContext & {
      previousItem: EmployeeResource | undefined
      id: string | number
    }
  >({
    mutationFn: ({ id, ...data }) => EmployeesApi.patch(id, data),
    onMutate: async ({ id, ...data }) => {
      await queryClient.cancelQueries({ queryKey: ["employees"] })
      const previousLists = queryClient.getQueriesData<EmployeesCollection>({
        queryKey: ["employees", "index"],
      }) as [QueryKey, EmployeesCollection | undefined][]
      const previousItem = queryClient.getQueryData<EmployeeResource>([
        "employees",
        "show",
        id,
      ])

      queryClient.setQueriesData(
        { queryKey: ["employees", "index"], exact: false },
        (old: EmployeesCollection | undefined) => {
          if (!old?.data) return old
          return {
            ...old,
            data: old.data.map((item: EmployeeResource) =>
              String(item.id) === String(id)
                ? {
                    ...item,
                    attributes: {
                      ...item.attributes,
                      ...data,
                      updated_at: new Date().toISOString(),
                    },
                  }
                : item
            ),
          }
        }
      )

      return { previousLists, previousItem, id }
    },
    onError: (error, _vars, context) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([key, data]) =>
          queryClient.setQueryData(key, data)
        )
      }
      toast.error(t("employees.messages.update_error"), {
        description: error.message,
        position: "top-right",
      })
    },
    onSuccess: (res) => {
      toast.success(res.message ?? t("employees.messages.update_success"), {
        position: "top-right",
      })
      queryClient.invalidateQueries({ queryKey: ["employees"] })
    },
  })

  const destroy = useMutation<
    { message: string },
    ApiError,
    string | number,
    EmployeesListsContext
  >({
    mutationFn: (id) =>
      EmployeesApi.delete(id) as unknown as Promise<{ message: string }>,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["employees"] })
      const previousLists = queryClient.getQueriesData<EmployeesCollection>({
        queryKey: ["employees", "index"],
      }) as [QueryKey, EmployeesCollection | undefined][]
      queryClient.setQueriesData(
        { queryKey: ["employees", "index"], exact: false },
        (old: EmployeesCollection | undefined) => {
          if (!old?.data) return old
          return {
            ...old,
            data: old.data.filter(
              (item: EmployeeResource) => String(item.id) !== String(id)
            ),
            meta: { ...old.meta, total: (old.meta?.total ?? 1) - 1 },
          }
        }
      )
      return { previousLists, id }
    },
    onError: (error, _id, context) => {
      if (context?.previousLists) {
        context.previousLists.forEach(([key, data]) =>
          queryClient.setQueryData(key, data)
        )
      }
      toast.error(t("employees.messages.delete_error"), {
        description: error.message,
        position: "top-right",
      })
    },
    onSuccess: (_res, id) => {
      queryClient.removeQueries({ queryKey: ["employees", "show", id] })
      queryClient.invalidateQueries({ queryKey: ["employees"] })
      toast.success(t("employees.messages.delete_success"), {
        position: "top-right",
      })
    },
  })

  return {
    create,
    update,
    destroy,
    isLoading:
      create.isPending || update.isPending || destroy.isPending,
  }
}
