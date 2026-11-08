import { Controller, UseFormReturn } from "react-hook-form"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import MemberComboboxField from "@/components/member-field"
import type { DonationFormData } from "@/modules/donations/validations"
import type { TFunction } from "@/context/i18n-context"

interface DonationFormDonorFieldsProps {
  form: UseFormReturn<DonationFormData>
  donorFieldId: string
  memberFieldId: string
  donorHintId: string
  churchId?: number
  t: TFunction
}

export function DonationFormDonorFields({
  form,
  donorFieldId,
  memberFieldId,
  donorHintId,
  churchId,
  t,
}: DonationFormDonorFieldsProps) {
  return (
    <fieldset aria-describedby={donorHintId} className="border border-border/80 rounded-lg p-3 space-y-3 bg-muted/10">
      <legend className="sr-only">{t("donations.fields.donor_group_label")}</legend>
      <Controller
        control={form.control}
        name="donor"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={donorFieldId}>{t("donations.fields.donor")}</FieldLabel>
            <Input {...field} id={donorFieldId} aria-invalid={fieldState.invalid} aria-describedby={donorHintId} placeholder={t("donations.fields.donor_placeholder")} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="memberId"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={memberFieldId}>{t("donations.fields.member")}</FieldLabel>
            <MemberComboboxField
              type="openField"
              id={memberFieldId}
              aria-invalid={fieldState.invalid}
              value={field.value ? Number(field.value) : undefined}
              onChange={(val) => field.onChange(val ? Number(val) : undefined)}
              placeholder={t("donations.fields.member_placeholder")}
              emptyMessage={t("donations.fields.member_empty")}
              filterChurchId={churchId}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <p id={donorHintId} className="text-xs bg-amber-500/10 text-amber-900 dark:text-amber-300 rounded-md p-2 border border-amber-500/20">
        {t("donations.fields.donor_member_hint")}
      </p>
    </fieldset>
  )
}

