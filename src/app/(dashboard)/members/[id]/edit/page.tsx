'use client'

import { useRouter, useParams } from "next/navigation"
import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import MemberFormStepper from "@/modules/members/components/MemberFormStepper"
import { transformMemberFormToApiFormat, transformApiFormatToMemberForm } from "@/modules/members/utils/formTransformers"
import { apiClient } from "@/lib/api-client"
import { formatToDateInput } from "@/lib/utils"
import type { MemberFormValues } from "@/modules/members/validations/memberFormValidation"
import { LayoutPage } from "@/app/(dashboard)/layoutPage"

export default function EditMemberPage() {
  const router = useRouter()
  const params = useParams()
  const { toast } = useToast()
  const [initialData, setInitialData] = useState<Partial<MemberFormValues> | null>(null)
  const [loading, setLoading] = useState(true)
  const [memberName, setMemberName] = useState("")

  const memberId = params.id as string

  useEffect(() => {
    const loadMember = async () => {
      try {
        setLoading(true)
        const response = await apiClient.members.getById(Number(memberId))
        const member = response.data

        // Usamos los nombres que vienen en tu JSON (camelCase)
        const formattedMember = {
          ...member,
          // Formateamos las fechas para los inputs
          birthDate: formatToDateInput(member.birthDate),
          membershipDate: formatToDateInput(member.membershipDate),
          baptismDate: formatToDateInput(member.baptismDate),
          hireDate: formatToDateInput(member.hireDate),
        }

        const transformedData = transformApiFormatToMemberForm(formattedMember)
        setInitialData(transformedData)
        setMemberName(`${member.firstName} ${member.lastName}`)
      } catch (err) {
        toast({
          title: "Error",
          description: "No se pudo cargar la información del miembro",
          variant: "destructive",
        })
        router.push("/members")
      } finally {
        setLoading(false)
      }
    }

    if (memberId) {
      loadMember()
    }
  }, [memberId, router, toast])

  const handleSubmit = async (data: MemberFormValues) => {
    try {
      const apiData = transformMemberFormToApiFormat(data)
      await apiClient.members.update(Number(memberId), apiData)

      toast({
        title: "Miembro actualizado",
        description: "Los datos del miembro han sido actualizados exitosamente.",
      })

      router.push("/members")
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Error al actualizar el miembro",
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push("/members")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Editar Miembro</h1>
            <p className="text-muted-foreground">Cargando información...</p>
          </div>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Cargando datos del miembro...</p>
          </div>
        </div>
      </div>
    )
  }

  return (

    <LayoutPage
      breadcrumbs={[
        { label: 'Miembros' },
        { label: memberName || "Editar Miembro" }
      ]}
      permission_view={'edit_members'}
      title="Editar Miembro"
      description="Actualiza la información del miembro en los siguientes pasos">
      <Card>
        <CardHeader>
          <CardTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push("/members")}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            Información del Miembro</CardTitle>
          <CardDescription>
            Actualiza la información del miembro en los siguientes pasos
          </CardDescription>
        </CardHeader>
        <CardContent>
          {initialData && (
            <MemberFormStepper
              key={memberId} // Force re-render when member changes
              initialData={initialData}
              onSubmit={handleSubmit}
              submitButtonText="Actualizar Miembro"
            />
          )}
        </CardContent>
      </Card>
    </LayoutPage>
  )
}
