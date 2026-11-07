"use client"

import { UseFormReturn, useWatch } from "react-hook-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useTranslation } from "@/context/i18n-context"
import type { MemberLookupData } from "@/modules/members/api-client/members"
import type { AbsenceFormData } from "../../validations"
import { Beneficiary, memberAbsentableId } from "./absence-form-defaults"

interface Props {
  form: UseFormReturn<AbsenceFormData>
  member: MemberLookupData
}

export function AbsencePublicBeneficiaryCard({ form, member }: Props) {
  const { t } = useTranslation()
  const absentableType = useWatch({ control: form.control, name: "absentable_type" })
  const isPastor = absentableType === "pastor"

  const onTypeChange = (val: string) => {
    const type = val as Beneficiary
    form.setValue("absentable_type", type, { shouldValidate: true })
    form.setValue("absentable_id", memberAbsentableId(member, type), { shouldValidate: true })
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-base font-semibold">{t("absences.form.requester_title")}</CardTitle>
        <CardDescription className="text-xs">{t("absences.form.beneficiary_description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-muted/40 border">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-foreground">{member.full_name || `${member.first_name} ${member.last_name}`}</span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${isPastor ? "bg-primary/10 text-primary" : "bg-secondary/20 text-secondary-foreground"}`}>
                {isPastor ? t("absences.pastor") : t("absences.employee")}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {t("absences.form.document")}: {member.document_number} {member.email ? `• ${member.email}` : ""}
            </p>
          </div>

          {member.is_pastor && member.is_employee && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">{t("absences.form.request_as")}</span>
              <Select value={absentableType} onValueChange={onTypeChange}>
                <SelectTrigger className="w-36 h-9 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="employee">{t("absences.employee")}</SelectItem>
                  <SelectItem value="pastor">{t("absences.pastor")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

