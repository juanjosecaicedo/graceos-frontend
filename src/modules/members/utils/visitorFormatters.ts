import type { TFunction } from "@/context/i18n-context"

export const getGenderLabel = (gender: string | null, t: TFunction) => {
  if (!gender) return "—"
  const map: Record<string, string> = {
    male: t("members.form_fields.personal.gender_male"),
    female: t("members.form_fields.personal.gender_female"),
    other: t("members.form_fields.personal.gender_other"),
  }
  return map[gender] ?? gender
}

export const getMaritalLabel = (status: string | null, t: TFunction) => {
  if (!status) return "—"
  const map: Record<string, string> = {
    single: t("members.form_fields.personal.marital_single"),
    married: t("members.form_fields.personal.marital_married"),
    divorced: t("members.form_fields.personal.marital_divorced"),
    widowed: t("members.form_fields.personal.marital_widowed"),
  }
  return map[status] ?? status
}

