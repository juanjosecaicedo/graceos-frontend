"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { ContractsApi } from "../api-client/contracts"
import {
  ContractResource,
  ContractCreateData,
  ContractUpdateData,
} from "../types"
import { ApiError } from "@/types/Api"
import { useTranslation } from "@/context/i18n-context"

export const useContractsMutations = (
  parentType: "pastors" | "employees",
  parentId: string | number
) => {
  const queryClient = useQueryClient()
  const { t } = useTranslation()

  const parentKey = [parentType, String(parentId)]
  const contractsKey = [parentType, String(parentId), "contracts"]

  const create = useMutation<{ message: string; contract: ContractResource }, ApiError, ContractCreateData>({
    mutationFn: (data) => ContractsApi.createContract(parentType, parentId, data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("contracts.messages.create_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: contractsKey })
      queryClient.invalidateQueries({ queryKey: parentKey })
    },
    onError: (error) => {
      toast.error(t("contracts.messages.create_error"), { description: error.message, position: "top-right" })
    },
  })

  const update = useMutation<{ message: string; contract: ContractResource }, ApiError, ContractUpdateData>({
    mutationFn: ({ id, ...data }) => ContractsApi.updateContract(id, data),
    onSuccess: (res) => {
      toast.success(res.message ?? t("contracts.messages.update_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: contractsKey })
      queryClient.invalidateQueries({ queryKey: parentKey })
    },
    onError: (error) => {
      toast.error(t("contracts.messages.update_error"), { description: error.message, position: "top-right" })
    },
  })

  const destroy = useMutation<{ message: string }, ApiError, string | number>({
    mutationFn: (id) => ContractsApi.deleteContract(id),
    onSuccess: () => {
      toast.success(t("contracts.messages.delete_success"), { position: "top-right" })
      queryClient.invalidateQueries({ queryKey: contractsKey })
      queryClient.invalidateQueries({ queryKey: parentKey })
    },
    onError: (error) => {
      toast.error(t("contracts.messages.delete_error"), { description: error.message, position: "top-right" })
    },
  })

  return { create, update, destroy }
}
