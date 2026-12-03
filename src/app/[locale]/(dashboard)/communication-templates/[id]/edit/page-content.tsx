'use client'

import { use, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage"
import { PERMISSIONS } from "@/lib/permissions"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { TemplateForm } from "@/modules/communication-templates/components/TemplateForm"
import { communicationTemplatesApi } from "@/modules/communication-templates/api-client/communicationTemplates"
import { CommunicationTemplateResource } from "@/modules/communication-templates/types"
import { toast } from "@/lib/toast"
import { useTranslation } from "@/context/i18n-context"

function EditTemplateContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const { t } = useTranslation()

  const [templateData, setTemplateData] = useState<CommunicationTemplateResource | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        setLoading(true)
        const result = await communicationTemplatesApi.get(id)
        setTemplateData(result.data)
      } catch {
        toast.error(t("communication_templates.messages.load_error") || "Error al cargar la plantilla", { position: "top-right" })
        router.push("/communication-templates")
      } finally {
        setLoading(false)
      }
    }

    fetchTemplate()
  }, [id, router, t])

  if (loading) {
    return (
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="pb-3 border-b border-border/60">
          <Skeleton className="h-6 w-48 rounded-md" />
          <Skeleton className="h-4 w-72 mt-1 rounded-md" />
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full rounded-lg" />
          ))}
          <Skeleton className="h-48 w-full rounded-lg" />
        </CardContent>
      </Card>
    )
  }

  if (!templateData) return null

  return (
    <Card className="border border-border/80 shadow-2xs">
      <CardHeader className="pb-3 border-b border-border/60">
        <CardTitle className="text-base font-bold">
          {t("communication_templates.edit.card_title") || "Editar plantilla"}
        </CardTitle>
        <CardDescription className="text-xs">
          {t("communication_templates.edit.card_desc") || "Modifica los campos y usa el panel de variables para insertar datos dinámicos."}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-4">
        <TemplateForm mode="edit" initialData={templateData} />
      </CardContent>
    </Card>
  )
}

export default function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  const { t } = useTranslation()

  return (
    <LayoutPage
      permission_view={PERMISSIONS.COMMUNICATION_TEMPLATES.EDIT}
      title={t("communication_templates.edit.title") || "Editar plantilla"}
      description={t("communication_templates.edit.description") || "Actualiza los datos de la plantilla de comunicación"}
      backUrl="/communication-templates"
      breadcrumbs={[
        { label: t("communication_templates.page.breadcrumb") || "Plantillas", href: "/communication-templates" },
        { label: t("communication_templates.edit.card_title") || "Editar plantilla" },
      ]}
    >
      <EditTemplateContent params={params} />
    </LayoutPage>
  )
}
