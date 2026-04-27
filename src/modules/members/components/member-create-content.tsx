"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import MemberFormStepper from "@/modules/members/components/MemberFormStepper"
import { transformMemberFormToApiFormat } from "@/modules/members/utils/formTransformers"
import type { MemberFormValues } from "@/modules/members/validations/memberFormValidation"
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations"
import { useTranslation } from "@/context/i18n-context"

export const MemberCreateContent = () => {
  const router = useRouter()
  const { create } = useMembersMutations()
  const { t } = useTranslation()

  const handleSubmit = async (data: MemberFormValues) => {
    const apiData = transformMemberFormToApiFormat(data)
    await create.mutateAsync(apiData as any)
    router.push("/members")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("members.form.title")}</CardTitle>
        <CardDescription>{t("members.form.create_description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <MemberFormStepper
          onSubmit={handleSubmit}
          submitButtonText={t("members.form_stepper.register_member")}
          isSubmitting={create.isPending}
        />
      </CardContent>
    </Card>
  )
}
