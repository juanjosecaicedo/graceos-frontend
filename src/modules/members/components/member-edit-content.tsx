"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import MemberFormStepper from "@/modules/members/components/MemberFormStepper"
import { transformMemberFormToApiFormat, transformApiFormatToMemberForm } from "@/modules/members/utils/formTransformers"
import type { MemberFormValues } from "@/modules/members/validations/memberFormValidation"
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations"
import { useMember } from "@/modules/members/hooks/useMembersQueries"
import { formatToDateInput } from "@/lib/utils"

interface MemberEditContentProps {
  memberId: string | number
}

export const MemberEditContent = ({ memberId }: MemberEditContentProps) => {
  const router = useRouter()
  const { update } = useMembersMutations()
  const { data, isLoading } = useMember(memberId)

  const member = data?.data

  const initialData = member ? transformApiFormatToMemberForm({
    ...member,
    birthDate: formatToDateInput(member.birthDate),
    membershipDate: formatToDateInput(member.membershipDate),
    baptismDate: formatToDateInput(member.baptismDate),
    hireDate: formatToDateInput(member.hireDate),
  }) : null

  const handleSubmit = async (formData: MemberFormValues) => {
    const apiData = transformMemberFormToApiFormat(formData)
    await update.mutateAsync({ id: memberId, ...apiData } as any)
    router.push("/members")
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Cargando datos del miembro...</p>
        </div>
      </div>
    )
  }

  if (!member) {
    return <div>No se encontró el miembro</div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Información del Miembro</CardTitle>
        <CardDescription>
          Actualiza la información del miembro en los siguientes pasos
        </CardDescription>
      </CardHeader>
      <CardContent>
        {initialData && (
          <MemberFormStepper
            key={String(memberId)}
            initialData={initialData}
            onSubmit={handleSubmit}
            submitButtonText="Actualizar Miembro"
            isSubmitting={update.isPending}
          />
        )}
      </CardContent>
    </Card>
  )
}
