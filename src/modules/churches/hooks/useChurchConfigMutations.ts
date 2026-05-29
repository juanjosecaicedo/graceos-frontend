"use client"

import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { ChurchApi } from "../api-client/church"

export function useSaveChurchMetasMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationKey: ['churches', 'meta', 'save'],
    mutationFn: (input: { churchId: number | string; metas: Record<string, string> }) => {
      const { churchId, metas } = input
      return ChurchApi.saveMetas(churchId, metas)
    },
    onSuccess: async (_data, variables) => {
      toast.success('Configuraciones guardadas correctamente')
      await qc.invalidateQueries({ queryKey: ['churches', variables.churchId, 'meta'] })
    },
  })
}
