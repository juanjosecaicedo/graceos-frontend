import { useState } from "react"
import { Controller, UseFormReturn } from "react-hook-form"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import DateField from "@/components/form/date-field"
import PriceField from "@/components/form/price-field"
import ChruchComboboxField from "@/components/church-field"
import type { CampaignFormData } from "@/modules/donations/validations"
import type { DonationCategoryResource } from "@/modules/donations/types/campaigns"
import type { TFunction } from "@/context/i18n-context"
import { CampaignCategoryPopover } from "./campaign-category-popover"

interface CampaignFormFieldsProps {
  form: UseFormReturn<CampaignFormData>
  categories: DonationCategoryResource[]
  ids: { name: string; description: string; category: string; combobox: string; church: string }
  t: TFunction
}

export function CampaignFormFields({ form, categories, ids, t }: CampaignFormFieldsProps) {
  const [categoryOpen, setCategoryOpen] = useState(false)

  return (
    <FieldGroup className="py-4">
      <Controller
        control={form.control}
        name="name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={ids.name}>{t("donations.campaigns.fields.name")}</FieldLabel>
            <Input {...field} id={ids.name} aria-invalid={fieldState.invalid} placeholder={t("donations.campaigns.fields.name_placeholder")} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="description"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={ids.description}>{t("donations.campaigns.fields.description")}</FieldLabel>
            <Textarea {...field} id={ids.description} aria-invalid={fieldState.invalid} placeholder={t("donations.campaigns.fields.description_placeholder")} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <div className="grid grid-cols-2 gap-4">
        <PriceField form={form} name="goal" label={t("donations.campaigns.fields.goal")} placeholder={t("donations.campaigns.fields.goal_placeholder")} />
        <Controller
          control={form.control}
          name="categoryId"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="flex flex-col">
              <FieldLabel htmlFor={ids.category}>{t("donations.campaigns.fields.category")}</FieldLabel>
              <CampaignCategoryPopover
                id={ids.category}
                comboboxId={ids.combobox}
                value={field.value}
                onSelect={(catId) => form.setValue("categoryId", catId, { shouldValidate: true, shouldDirty: true })}
                invalid={fieldState.invalid}
                categories={categories}
                categoryOpen={categoryOpen}
                setCategoryOpen={setCategoryOpen}
                t={t}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <DateField form={form} name="startDate" label={t("donations.campaigns.fields.start_date")} placeholder={t("donations.campaigns.fields.start_date_placeholder")} />
        <DateField form={form} name="endDate" label={t("donations.campaigns.fields.end_date")} placeholder={t("donations.campaigns.fields.end_date_placeholder")} />
      </div>

      <Controller
        control={form.control}
        name="churchId"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={ids.church}>{t("donations.campaigns.fields.church")}</FieldLabel>
            <ChruchComboboxField type="openField" id={ids.church} aria-invalid={fieldState.invalid} value={field.value ? Number(field.value) : undefined} onChange={(val) => field.onChange(val ? Number(val) : undefined)} placeholder={t("donations.campaigns.fields.church_placeholder")} emptyMessage={t("donations.campaigns.fields.church_empty")} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </FieldGroup>
  )
}
