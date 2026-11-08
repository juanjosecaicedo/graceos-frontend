"use client"

import { useEffect, useMemo, useRef } from "react"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { useTranslation } from "@/context/i18n-context"
import type { MemberLookupData } from "@/modules/members/api-client/members"
import { useVacationBalance } from "../../hooks/useAbsencesQueries"
import { usePublicAbsenceVacationBalance } from "../../hooks/usePublicAbsences"
import type { AbsenceResource } from "../../types"
import { AbsenceFormData, getAbsenceSchema } from "../../validations"
import { Beneficiary, buildAbsenceDefaults } from "./absence-form-defaults"

interface Options {
  initialData?: AbsenceResource
  mode: "create" | "edit"
  isPublic: boolean
  isStaff: boolean
  member?: MemberLookupData
  defaultAbsentableType?: Beneficiary
  defaultAbsentableId?: number
  defaultChurchId?: number
}

export function useAbsenceForm(opts: Options) {
  const { t } = useTranslation()
  const { initialData, mode, isPublic, isStaff, member } = opts
  const maxDaysRef = useRef<number | undefined>(undefined)

  const defaultValues = useMemo(
    () => buildAbsenceDefaults(opts),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [initialData, isPublic, member, opts.defaultAbsentableType, opts.defaultAbsentableId, opts.defaultChurchId],
  )

  const form = useForm<AbsenceFormData>({
    mode: "onChange",
    resolver: (values, context, options) =>
      zodResolver(getAbsenceSchema(t, { maxVacationDays: maxDaysRef.current }))(values, context, options),
    defaultValues,
  })

  useEffect(() => {
    if (initialData) form.reset(defaultValues)
  }, [initialData, defaultValues, form])

  const [absentableType, absentableId, category] = useWatch({
    control: form.control,
    name: ["absentable_type", "absentable_id", "category"],
  })

  const admin = useVacationBalance(
    { absentable_type: absentableType, absentable_id: absentableId },
    { enabled: !isPublic && category === "vacation" && !!absentableId },
  )
  const pub = usePublicAbsenceVacationBalance({
    member_id: member?.id,
    document_number: member?.document_number,
    enabled: Boolean(isPublic && isStaff && category === "vacation"),
  })

  const balance = isPublic ? pub.data : admin.data
  const balanceLoading = isPublic ? pub.isLoading : admin.isLoading
  const currentRequested =
    mode === "edit" && initialData?.attributes.status === "requested" ? Number(initialData.attributes.days_count) : 0

  useEffect(() => {
    maxDaysRef.current = balance ? (balance.remaining_days ?? 0) + currentRequested : undefined
  }, [balance, currentRequested])

  return { form, balance, balanceLoading }
}

