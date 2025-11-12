"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {toast} from "sonner";

type MetaItem = { name: string; value: string; visible?: number }

async function fetchMetas(churchId: number) {
  const res = await fetch(`/api/churches/${churchId}/meta`, { cache: 'no-store' })
  if (!res.ok) throw new Error('No se pudieron cargar las configuraciones')
  return (await res.json()) as { data: Array<{ name: string; value: string; visible?: number }> }
}

async function saveMetasRequest(churchId: number, payload: { metas: MetaItem[]; mode?: 'merge' | 'replace' }) {
  const res = await fetch(`/api/churches/${churchId}/meta`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw new Error(body?.error?.message || 'No se pudo guardar la configuración')
  }
  return res.json()
}

export function useChurchMetasQuery(churchId?: number) {
  return useQuery({
    queryKey: ['churches', churchId, 'meta'],
    queryFn: () => fetchMetas(churchId as number),
    enabled: !!churchId,
  })
}

export function useSaveChurchMetasMutation() {
  const qc = useQueryClient()
  return useMutation({
    mutationKey: ['churches', 'meta', 'save'],
    mutationFn: (input: { churchId: number; metas: MetaItem[]; mode?: 'merge' | 'replace' }) => {
      const { churchId, ...rest } = input
      if (!Number.isFinite(churchId) || churchId <= 0) {
        return Promise.reject(new Error('ID de iglesia inválido'))
      }
      return saveMetasRequest(churchId, rest)
    },
    onSuccess: async (_data, variables) => {
      toast.success('Configuraciones guardadas correctamente')
      await qc.invalidateQueries({ queryKey: ['churches', variables.churchId, 'meta'] })
    },
  })
}
