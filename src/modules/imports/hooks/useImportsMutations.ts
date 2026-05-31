import { useMutation } from "@tanstack/react-query"
import { importsApi } from "../api-client/imports"
import { ImportResult } from "../types"
import { ApiError } from "@/types/Api"
import { toast } from "sonner"

export const useImportsMutations = () => {
  const importEntities = useMutation<ImportResult, ApiError, { entity: string; file: File }>({
    mutationFn: ({ entity, file }) => importsApi.importEntities(entity, file),
    onSuccess: (data) => {
      toast.success('Importación completada', {
        position: 'top-right',
        description: `${data.created} creados, ${data.updated} actualizados, ${data.skipped} omitidos`,
      })
    },
    onError: (error) => {
      toast.error('Error al importar', {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  return { importEntities }
}
