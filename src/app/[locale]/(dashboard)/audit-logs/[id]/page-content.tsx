"use client"

import { use } from "react"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { AuditLogDetailContent } from "@/modules/audit-logs/components/audit-log-detail-content"
import { useAuditLog } from "@/modules/audit-logs/hooks/useAuditLogsQueries"
import { PERMISSIONS } from "@/lib/permissions"
import { useTranslation } from "@/context/i18n-context"

export default function AuditLogDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)
  const { t } = useTranslation()
  const { data: logResource, isLoading } = useAuditLog(id)

  const entityName = logResource?.attributes?.entity ? ` - ${logResource.attributes.entity}` : ""

  return (
    <LayoutPage
      permission_view={PERMISSIONS.AUDIT_LOGS.VIEW}
      title={`${t("audit_logs.detail.title") || "Detalle de Auditoría"}${entityName}`}
      description={t("audit_logs.detail.description") || "Información detallada de la operación realizada y trazabilidad de cambios"}
      backUrl="/audit-logs"
      breadcrumbs={[
        { label: t("audit_logs.breadcrumbs.audit") || "Auditoría", href: "/audit-logs" },
        { label: `#${id}` }
      ]}
    >
      <AuditLogDetailContent logResource={logResource} isLoading={isLoading} />
    </LayoutPage>
  )
}
