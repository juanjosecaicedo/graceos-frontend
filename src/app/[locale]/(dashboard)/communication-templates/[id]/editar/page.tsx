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
import { toast } from "sonner"

function EditTemplateContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()

  const [templateData, setTemplateData] = useState<CommunicationTemplateResource | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        setLoading(true)
        const result = await communicationTemplatesApi.get(id)
        setTemplateData(result.data)
      } catch {
        toast.error('Error al cargar la plantilla', { position: 'top-right' })
        router.push('/communication-templates')
      } finally {
        setLoading(false)
      }
    }

    fetchTemplate()
  }, [id, router])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-72 mt-1" />
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
          <Skeleton className="h-48 w-full" />
        </CardContent>
      </Card>
    )
  }

  if (!templateData) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Editar plantilla</CardTitle>
        <CardDescription>
          Modifica los campos y usa el panel de variables para insertar datos dinámicos.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <TemplateForm mode="edit" initialData={templateData} />
      </CardContent>
    </Card>
  )
}

export default function EditTemplatePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <LayoutPage
      permission_view={PERMISSIONS.COMMUNICATION_TEMPLATES.EDIT}
      title="Editar plantilla"
      description="Actualiza los datos de la plantilla de comunicación"
      backUrl="/communication-templates"
      breadcrumbs={[
        { label: "Plantillas de comunicación", href: "/communication-templates" },
        { label: "Editar plantilla" },
      ]}
    >
      <EditTemplateContent params={params} />
    </LayoutPage>
  )
}
