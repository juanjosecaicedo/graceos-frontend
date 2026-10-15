"use client"

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { AuditLogsContent } from "@/modules/audit-logs/components/audit-logs-content"
import { PERMISSIONS } from "@/lib/permissions"
import { useTranslation } from "@/context/i18n-context"

export default function AuditLogsPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.AUDIT_LOGS.VIEW}
      title={t("audit_logs.title") || "Registros de auditoría"}
      description={t("audit_logs.description") || "Registro de actividades y trazabilidad de operaciones en el sistema"}
      breadcrumbs={[
        { label: t("audit_logs.breadcrumbs.audit") || "Auditoría" }
      ]}
    >
      <AuditLogsContent />
    </LayoutPage>
  )
}
