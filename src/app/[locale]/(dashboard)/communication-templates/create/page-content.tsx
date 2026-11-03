'use client'

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TemplateForm } from "@/modules/communication-templates/components/TemplateForm"
import { useTranslation } from "@/context/i18n-context"

export default function CreateTemplatePage() {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.COMMUNICATION_TEMPLATES.CREATE}
      title={t("communication_templates.create.title") || "Nueva Plantilla de Comunicación"}
      description={t("communication_templates.create.description") || "Crea una nueva plantilla para emails o mensajes de WhatsApp"}
      backUrl="/communication-templates"
      breadcrumbs={[
        { label: t("communication_templates.page.breadcrumb") || "Plantillas", href: "/communication-templates" },
        { label: t("communication_templates.actions.new_template") || "Nueva plantilla" },
      ]}
    >
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-base font-bold">
            {t("communication_templates.create.card_title") || "Nueva plantilla de comunicación"}
          </CardTitle>
          <CardDescription className="text-xs">
            {t("communication_templates.create.card_desc") || "Completa los campos y usa el panel de variables para insertar datos dinámicos."}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <TemplateForm mode="create" />
        </CardContent>
      </Card>
    </LayoutPage>
  )
}
