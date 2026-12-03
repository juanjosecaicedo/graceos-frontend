import { useMutation } from "@tanstack/react-query"
import { importsApi } from "../api-client/imports"
import { ImportResult } from "../types"
import { ApiError } from "@/types/Api"
import { toast } from "@/lib/toast"
import { useTranslation } from "@/context/i18n-context"

export const useImportsMutations = () => {
  const { t } = useTranslation();

  const importEntities = useMutation<ImportResult, ApiError, { entity: string; file: File }>({
    mutationFn: ({ entity, file }) => importsApi.importEntities(entity, file),
    onSuccess: (data) => {
      toast.success(t("imports.messages.success"), {
        position: 'top-right',
        description: t("imports.messages.success_desc", { created: data.created, updated: data.updated, skipped: data.skipped }),
      })
    },
    onError: (error) => {
      toast.error(t("imports.messages.error"), {
        position: 'top-right',
        description: error.message,
      })
    },
  })

  return { importEntities }
}
