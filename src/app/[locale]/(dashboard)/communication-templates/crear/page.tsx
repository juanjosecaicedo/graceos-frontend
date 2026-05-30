'use client'

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TemplateForm } from "@/modules/communication-templates/components/TemplateForm"

export default function CreateTemplatePage() {
  return (
    <LayoutPage
      permission_view={PERMISSIONS.COMMUNICATION_TEMPLATES.CREATE}
      title="Nueva plantilla"
      description="Crea una nueva plantilla de comunicación"
      backUrl="/communication-templates"
      breadcrumbs={[
        { label: "Plantillas de comunicación", href: "/communication-templates" },
        { label: "Nueva plantilla" },
      ]}
    >
      <Card>
        <CardHeader>
          <CardTitle>Nueva plantilla de comunicación</CardTitle>
          <CardDescription>
            Completa los campos y usa el panel de variables para insertar datos dinámicos.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TemplateForm mode="create" />
        </CardContent>
      </Card>
    </LayoutPage>
  )
}
