'use client'

import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import MemberFormStepper from "@/modules/members/components/MemberFormStepper"
import { transformMemberFormToApiFormat } from "@/modules/members/utils/formTransformers"
import { apiClient } from "@/lib/api-client"
import type { MemberFormValues } from "@/modules/members/validations/memberFormValidation"
import { LayoutPage } from "../../layoutPage"

export default function CreateMemberPage() {
  const router = useRouter()
  const { toast } = useToast()

  const handleSubmit = async (data: MemberFormValues) => {
    try {
      const apiData = transformMemberFormToApiFormat(data)
      await apiClient.members.create(apiData)

      toast({
        title: "Miembro registrado",
        description: "El nuevo miembro ha sido registrado exitosamente.",
      })

      router.push("/members")
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Error al registrar el miembro",
        variant: "destructive",
      })
    }
  }

  return (
    <LayoutPage
      breadcrumbs={[{ href: '/members', label: 'Miembros' }, { label: 'Nuevo Miembro' }]}
      permission_view={'create_members'}
      title="Nuevo Miembro"
      description="Registra un nuevo miembro de la iglesia"
      backUrl="/members">
      <Card>
        <CardHeader>
          <CardTitle>
            Información del Miembro
          </CardTitle>
          <CardDescription>
            Complete todos los pasos para registrar el nuevo miembro
          </CardDescription>
        </CardHeader>
        <CardContent>
          <MemberFormStepper
            onSubmit={handleSubmit}
            submitButtonText="Registrar Miembro"
          />
        </CardContent>
      </Card>
    </LayoutPage>
  )
}
