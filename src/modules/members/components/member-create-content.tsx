"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import MemberFormStepper from "@/modules/members/components/MemberFormStepper"
import { transformMemberFormToApiFormat } from "@/modules/members/utils/formTransformers"
import type { MemberFormValues } from "@/modules/members/validations/memberFormValidation"
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations"

export const MemberCreateContent = () => {
  const router = useRouter()
  const { create } = useMembersMutations()

  const handleSubmit = async (data: MemberFormValues) => {
    const apiData = transformMemberFormToApiFormat(data)
    await create.mutateAsync(apiData as any)
    router.push("/members")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Información del Miembro</CardTitle>
        <CardDescription>Complete todos los pasos para registrar el nuevo miembro</CardDescription>
      </CardHeader>
      <CardContent>
        <MemberFormStepper
          onSubmit={handleSubmit}
          submitButtonText="Registrar Miembro"
          isSubmitting={create.isPending}
        />
      </CardContent>
    </Card>
  )
}
