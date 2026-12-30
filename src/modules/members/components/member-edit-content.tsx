"use client"

import { useRouter } from "next/navigation"
import MemberFormSections from "@/modules/members/components/MemberFormSections"
import { transformMemberFormToApiFormat, transformApiFormatToMemberForm } from "@/modules/members/utils/formTransformers"
import { toLevelFilter } from "@/modules/spiritual-tracking/utils/levels"
import type { MemberFormValues } from "@/modules/members/validations/memberFormValidation"
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations"
import { useMember } from "@/modules/members/hooks/useMembersQueries"
import { formatToDateInput } from "@/lib/utils"
import { useTranslation } from "@/context/i18n-context"
import { Skeleton } from "@/components/ui/skeleton"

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
  }) : null

  const handleSubmit = async (formData: MemberFormValues) => {
    const apiData = transformMemberFormToApiFormat(formData)
    // Un nivel de una importación antigua se ve como "Sin asignar": no se borra al editar otra cosa.
    if (!apiData.spiritual_level && toLevelFilter(attrs?.spiritual_level) === "unassigned") delete apiData.spiritual_level
    await update.mutateAsync({ id: memberId, ...apiData })
    router.push("/members")
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-16 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    )
  }

  if (!attrs) {
    return <div className="py-8 text-center text-sm text-muted-foreground">{t("members.edit.not_found")}</div>
  }

  return (
    <div className="flex flex-col gap-6">
      {initialData && (
        <MemberFormSections
          key={String(memberId)}
          initialData={initialData}
          onSubmit={handleSubmit}
          submitButtonText={t("members.form_stepper.update_member")}
          isSubmitting={update.isPending}
        />
      )}
    </div>
  )
}
