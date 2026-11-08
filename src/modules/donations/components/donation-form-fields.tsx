import { useState } from "react"
import { Controller, UseFormReturn } from "react-hook-form"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import DateField from "@/components/form/date-field"
import PriceField from "@/components/form/price-field"
import type { DonationFormData } from "@/modules/donations/validations"
import type { CampaignResource } from "@/modules/donations/types/campaigns"
import type { TFunction } from "@/context/i18n-context"
import { DonationCampaignPopover } from "./donation-campaign-popover"
import { DonationFormDonorFields } from "./donation-form-donor-fields"

interface DonationFormFieldsProps {
  form: UseFormReturn<DonationFormData>
  campaigns: CampaignResource[]
  churchId?: number
  ids: { campaign: string; listbox: string; donor: string; member: string; hint: string; type: string; note: string }
  t: TFunction
}

export function DonationFormFields({ form, campaigns, churchId, ids, t }: DonationFormFieldsProps) {
  const [campaignOpen, setCampaignOpen] = useState(false)

  return (
    <FieldGroup className="py-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Controller
          control={form.control}
          name="campaignId"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="flex flex-col">
              <FieldLabel htmlFor={ids.campaign}>{t("donations.fields.campaign")}</FieldLabel>
              <DonationCampaignPopover
                id={ids.campaign}
                listboxId={ids.listbox}
                value={field.value}
                onSelect={(id) => form.setValue("campaignId", id, { shouldValidate: true, shouldDirty: true })}
                invalid={fieldState.invalid}
                campaigns={campaigns}
                campaignOpen={campaignOpen}
                setCampaignOpen={setCampaignOpen}
                t={t}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <DateField form={form} name="date" label={t("donations.fields.date")} placeholder={t("donations.fields.date_placeholder")} />
      </div>

      <DonationFormDonorFields form={form} donorFieldId={ids.donor} memberFieldId={ids.member} donorHintId={ids.hint} churchId={churchId} t={t} />
      <PriceField form={form} name="amount" label={t("donations.fields.amount")} placeholder={t("donations.fields.amount_placeholder")} />

      <Controller
        control={form.control}
        name="type"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={ids.type}>{t("donations.fields.type")}</FieldLabel>
            <Select onValueChange={field.onChange} value={field.value ?? ""}>
              <SelectTrigger id={ids.type} aria-invalid={fieldState.invalid} className="w-full"><SelectValue placeholder={t("donations.fields.type_placeholder")} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="anonymous">{t("donations.types.anonymous")}</SelectItem>
                <SelectItem value="identified">{t("donations.types.identified")}</SelectItem>
                <SelectItem value="member">{t("donations.types.member")}</SelectItem>
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="note"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={ids.note}>{t("donations.fields.note")}</FieldLabel>
            <Textarea {...field} id={ids.note} aria-invalid={fieldState.invalid} placeholder={t("donations.fields.note_placeholder")} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </FieldGroup>
  )
}
