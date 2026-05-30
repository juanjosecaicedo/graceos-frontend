'use client'

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { DataTable } from "@/components/data-table"
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { EyeIcon, InfoIcon, LucideProps, MailsIcon, MessageCircleIcon, Plus, RefreshCw } from "lucide-react"
import { ColumnDef } from "@tanstack/react-table"

import { Filters, CommunicationTemplateResource } from "@/modules/communication-templates/types"
import { useCommunicationTemplates, useEntityTypes } from "@/modules/communication-templates/hooks/useCommunicationTemplatesQueries"
import { useCommunicationTemplatesMutations } from "@/modules/communication-templates/hooks/useCommunicationTemplatesMutations"
import LoadDefaultTemplates from "@/app/[locale]/(dashboard)/communication-templates/components/LoadDefaultTemplates"
import { handleGenericFilterChange } from "@/lib/utils"

export default function CommunicationTemplatesPage() {
  const router = useRouter()

  const [filtersData, setFiltersData] = useState<Filters>({
    search: '',
    church_id: undefined,
    page: 1,
    perPage: 10,
  })

  const permissions = usePermissions()
  const canEdit = permissions.hasPermission(PERMISSIONS.COMMUNICATION_TEMPLATES.EDIT)
  const canDelete = permissions.hasPermission(PERMISSIONS.COMMUNICATION_TEMPLATES.DELETE)

  const { data: templateData, isLoading } = useCommunicationTemplates(filtersData)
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
    router.push(`/communication-templates/${item.id}/editar`)
  }

  const handleDelete = async (id: string | number) => {
    try {
      await destroy.mutateAsync(id)
    } catch {
      // handled by mutation's onError
    }
  }

  const columns: ColumnDef<CommunicationTemplateResource>[] = [
    {
      id: "name",
      header: "Nombre",
      accessorFn: (row) => row.attributes.name,
    },
    {
      id: "type",
      header: "Tipo",
      cell: ({ row }) => {
        const type = row.original.attributes.type
        const config: {
          label: string
          icon: React.ForwardRefExoticComponent<Omit<LucideProps, "ref"> & React.RefAttributes<SVGSVGElement>>
          variant: "outline" | "secondary"
        } = type === 'email'
            ? { label: 'Email', icon: MailsIcon, variant: 'outline' }
            : { label: 'Whatsapp', icon: MessageCircleIcon, variant: 'secondary' }
        return (
          <Badge variant={config.variant}>
            <span className="mr-1">{config.label}</span>
            <config.icon size={14} />
          </Badge>
        )
      },
    },
    {
      id: "subject",
      header: "Asunto",
      accessorFn: (row) => row.attributes.subject ?? '—',
    },
    {
      id: "content",
      header: "Contenido",
      cell: ({ row }) => {
        const { content, name } = row.original.attributes
        return (
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="max-w-[14rem] truncate cursor-pointer">{content}</p>
            </TooltipTrigger>
            <TooltipContent className="max-w-72 py-3 text-pretty">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <InfoIcon className="size-4" />
                  <p className="text-sm font-bold">{name}</p>
                </div>
                <p className="max-h-72 overflow-y-auto">{content}</p>
              </div>
            </TooltipContent>
          </Tooltip>
        )
      },
    },
    {
      id: "entity_type",
      header: "Entidad",
      cell: ({ row }) => {
        const entity_type = row.original.attributes.entity_type
        const match = entityTypes.find((e) => e.key === entity_type)
        return <Badge variant="secondary">{match?.label ?? entity_type}</Badge>
      },
    },
    {
      id: "locale",
      header: "Idioma",
      accessorFn: (row) => row.attributes.locale,
    },
    {
      id: "created_at",
      header: "Creado",
      accessorFn: (row) => row.attributes.created_at,
    },
  ]

  return (
    <LayoutPage
      permission_view={PERMISSIONS.COMMUNICATION_TEMPLATES.VIEW}
      title="Plantillas de comunicación"
      description="Gestión de plantillas de comunicación"
      breadcrumbs={[{ label: "Plantillas de comunicación" }]}
    >
      <DataTable
        columns={columns}
        data={templates}
        searchPlaceholder="Buscar por nombre..."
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
        actions={(item) => (
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={`/api/communication-templates/${item.id}/preview`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="ghost" size="sm" aria-label="Vista previa">
                  <EyeIcon className="h-4 w-4" />
                </Button>
              </a>
            </TooltipTrigger>
            <TooltipContent>Vista previa</TooltipContent>
          </Tooltip>
        )}
        onEdit={canEdit ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        showConfirmOnDelete={true}
        onChangeChurch={(value) => handleGenericFilterChange('church_id', value, setFiltersData)}
        toolbar={
          <PermissionGuard permissions={[PERMISSIONS.COMMUNICATION_TEMPLATES.CREATE]}>
            <LoadDefaultTemplates />
            <Button
              variant="outline"
              onClick={() => handleGenericFilterChange('church_id', undefined, setFiltersData)}
            >
              <RefreshCw size={16} />
              <span>Limpiar</span>
            </Button>
            <Button onClick={() => router.push('/communication-templates/crear')}>
              <Plus className="mr-2 h-4 w-4" />
              Nueva plantilla
            </Button>
          </PermissionGuard>
        }
      />
    </LayoutPage>
  )
}
