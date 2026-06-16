"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import MemberFormStepper from "@/modules/members/components/MemberFormStepper"
import { transformMemberFormToApiFormat, transformApiFormatToMemberForm } from "@/modules/members/utils/formTransformers"
import type { MemberFormValues } from "@/modules/members/validations/memberFormValidation"
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations"
import { useMember } from "@/modules/members/hooks/useMembersQueries"
import { formatToDateInput } from "@/lib/utils"
import { useTranslation } from "@/context/i18n-context"

interface MemberEditContentProps {
  memberId: string | number
}

export const MemberEditContent = ({ memberId }: MemberEditContentProps) => {
  const router = useRouter()
  const { update } = useMembersMutations()
  const { data, isLoading } = useMember(memberId)
  const { t } = useTranslation()

  const attrs = data?.data?.attributes

  const initialData = attrs ? transformApiFormatToMemberForm({
    ...attrs,
    birth_date: formatToDateInput(attrs.birth_date ?? undefined),
    membership_date: formatToDateInput(attrs.membership_date ?? undefined),
    baptism_date: formatToDateInput(attrs.baptism_date ?? undefined),
    hire_date: formatToDateInput(attrs.hire_date ?? undefined),
  }) : null

  const handleSubmit = async (formData: MemberFormValues) => {
    const apiData = transformMemberFormToApiFormat(formData)
    await update.mutateAsync({ id: memberId, ...apiData })
    router.push("/members")
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t("members.edit.loading")}</p>
        </div>
      </div>
    )
  }

  if (!attrs) {
    return <div>{t("members.edit.not_found")}</div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("members.form.title")}</CardTitle>
        <CardDescription>
          {t("members.form.edit_description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {initialData && (
          <MemberFormStepper
            key={String(memberId)}
            initialData={initialData}
            onSubmit={handleSubmit}
            submitButtonText={t("members.form_stepper.update_member")}
            isSubmitting={update.isPending}
          />
        )}
      </CardContent>
    </Card>
  )
}
