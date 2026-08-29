"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"

import { DataTable } from "@/components/data-table"
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { EyeIcon, Plus, RefreshCw } from "lucide-react"

import { Filters, CommunicationTemplateResource } from "@/modules/communication-templates/types"
import { useCommunicationTemplates, useEntityTypes } from "@/modules/communication-templates/hooks/useCommunicationTemplatesQueries"
import { useCommunicationTemplatesMutations } from "@/modules/communication-templates/hooks/useCommunicationTemplatesMutations"
import { TemplateStatsCards } from "./template-stats-cards"
import { getTemplateColumns } from "./template-columns"
import LoadDefaultTemplates from "./LoadDefaultTemplates"
import { handleGenericFilterChange } from "@/lib/utils"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"

export function CommunicationTemplatesContent() {
  const router = useRouter()
  const { t } = useTranslation()

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    church_id: undefined,
    page: 1,
    perPage: 10,
  })

  const permissions = usePermissions()
  const canEdit = permissions.hasPermission(PERMISSIONS.COMMUNICATION_TEMPLATES.EDIT)
  const canDelete = permissions.hasPermission(PERMISSIONS.COMMUNICATION_TEMPLATES.DELETE)

  const { data: templateData, isLoading, refetch } = useCommunicationTemplates(filtersData)
  const templates = useMemo(() => templateData?.data ?? [], [templateData])
  const pagination = useMemo(() => ({
    page: templateData?.meta.current_page ?? 1,
    pageSize: templateData?.meta.per_page ?? 10,
    total: templateData?.meta.total ?? 0,
  }), [templateData])

  const { data: entityTypesData } = useEntityTypes()
  const entityTypes = useMemo(() => entityTypesData?.data ?? [], [entityTypesData])

  const { destroy, isLoading: mutationLoading } = useCommunicationTemplatesMutations()

  const handleEdit = (item: CommunicationTemplateResource) => {
    router.push(`/communication-templates/${item.id}/edit`)
  }

  const handleDelete = async (id: string | number) => {
    try {
      await destroy.mutateAsync(id)
    } catch {
      // handled by mutation's onError
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <TemplateStatsCards />

      <DataTable
        columns={getTemplateColumns(t, entityTypes)}
        data={templates}
        searchPlaceholder={t("communication_templates.filters.search") || "Buscar por nombre..."}
        onSearchChange={(value) =>
          setFiltersData((prev) => ({ ...prev, search: value, page: 1 }))
        }
        filters={[]}
        pagination={{
          page: pagination.page,
          pageSize: pagination.pageSize,
          total: pagination.total,
          onPageChange: (page) => handleGenericFilterChange('page', page, setFiltersData),
          onPageSizeChange: (pageSize) => handleGenericFilterChange('perPage', pageSize, setFiltersData),
        }}
        loading={isLoading || mutationLoading}
        onRefresh={refetch}
        actions={(item) => (
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={`/api/communication-templates/${item.id}/preview`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="ghost" size="sm" aria-label={t("communication_templates.actions.preview") || "Vista previa"}>
                  <EyeIcon className="size-4" />
                </Button>
              </a>
            </TooltipTrigger>
            <TooltipContent>{t("communication_templates.actions.preview") || "Vista previa"}</TooltipContent>
          </Tooltip>
        )}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        showConfirmOnDelete={true}
        onChangeChurch={(value) => handleGenericFilterChange('church_id', value, setFiltersData)}
        timestamps
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.COMMUNICATION_TEMPLATES.CREATE]}>
            <LoadDefaultTemplates />
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleGenericFilterChange('church_id', undefined, setFiltersData)}
            >
              <RefreshCw data-icon="inline-start" />
              <span>{t("communication_templates.actions.clear_filter") || "Limpiar"}</span>
            </Button>
            <Button size="sm" onClick={() => router.push('/communication-templates/create')}>
              <Plus data-icon="inline-start" />
              {t("communication_templates.actions.new_template") || "Nueva plantilla"}
            </Button>
          </PermissionGuard>
        }
      />
    </div>
  )
}
