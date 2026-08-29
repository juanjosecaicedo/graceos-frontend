'use client'

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { CommunicationTemplatesContent } from "@/modules/communication-templates/components/communication-templates-content"
import { useTranslation } from "@/context/i18n-context"

export default function CommunicationTemplatesPage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.COMMUNICATION_TEMPLATES.VIEW}
      title={t("communication_templates.page.title") || "Plantillas de Comunicación"}
      description={t("communication_templates.page.description") || "Gestión de plantillas de comunicación para emails y mensajes de WhatsApp"}
      breadcrumbs={[{ label: t("communication_templates.page.breadcrumb") || "Plantillas" }]}
    >
      <CommunicationTemplatesContent />
    </LayoutPage>
  )
}
