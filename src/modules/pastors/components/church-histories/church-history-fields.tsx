"use client"

import { Controller, UseFormReturn, useWatch } from "react-hook-form"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { useTranslation } from "@/context/i18n-context"
import { useChurches } from "@/modules/churches/hooks/useChurchesQueries"
import type { ChurchHistoryFormData } from "@/modules/pastors/validations"

export function ChurchHistoryFields({ form }: { form: UseFormReturn<ChurchHistoryFormData> }) {
  const { t } = useTranslation()
  const { data: churchesData } = useChurches({ page: 1, perPage: 100 })
  const churches = churchesData?.data ?? []
  const isCurrent = useWatch({ control: form.control, name: "is_current" })
  const { errors } = form.formState

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field data-invalid={!!errors.church_name}>
          <FieldLabel htmlFor="h_church_name">{t("pastors.church_history.form.church_name")} <span className="text-destructive">*</span></FieldLabel>
          <Input id="h_church_name" {...form.register("church_name")} placeholder={t("pastors.church_history.form.church_name_placeholder")} />
          {errors.church_name && <FieldError errors={[errors.church_name]} />}
        </Field>

        <Field>
          <FieldLabel htmlFor="h_church_id">{t("pastors.church_history.form.system_church")}</FieldLabel>
          <Controller
            name="church_id"
            control={form.control}
            render={({ field }) => (
              <Select value={field.value || "none"} onValueChange={field.onChange}>
                <SelectTrigger id="h_church_id"><SelectValue placeholder={t("pastors.church_history.form.select_system_church")} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t("pastors.church_history.form.external_church")}</SelectItem>
                  {churches.map((c) => (<SelectItem key={c.id} value={String(c.id)}>{c.attributes.name}</SelectItem>))}
                </SelectContent>
              </Select>
            )}
          />
        </Field>

        <Field data-invalid={!!errors.role}>
          <FieldLabel htmlFor="h_role">{t("pastors.church_history.form.role")} <span className="text-destructive">*</span></FieldLabel>
          <Input id="h_role" {...form.register("role")} placeholder={t("pastors.church_history.form.role_placeholder")} />
          {errors.role && <FieldError errors={[errors.role]} />}
        </Field>

        <Field>
          <FieldLabel htmlFor="h_location">{t("pastors.church_history.form.location")}</FieldLabel>
          <Input id="h_location" {...form.register("church_location")} placeholder={t("pastors.church_history.form.location_placeholder")} />
        </Field>

        <Field data-invalid={!!errors.start_date}>
          <FieldLabel htmlFor="h_start_date">{t("pastors.church_history.form.start_date")} <span className="text-destructive">*</span></FieldLabel>
          <Input id="h_start_date" type="date" {...form.register("start_date")} />
          {errors.start_date && <FieldError errors={[errors.start_date]} />}
        </Field>

        <Field data-invalid={!!errors.end_date}>
          <FieldLabel htmlFor="h_end_date">{t("pastors.church_history.form.end_date")} <span className="text-xs text-muted-foreground">{t("pastors.church_history.form.end_date_hint")}</span></FieldLabel>
          <Input id="h_end_date" type="date" {...form.register("end_date")} />
          {errors.end_date && <FieldError errors={[errors.end_date]} />}
        </Field>
      </div>

      <div className="flex items-center gap-3 py-1">
        <Controller name="is_current" control={form.control} render={({ field }) => (<Switch id="h_is_current" checked={field.value} onCheckedChange={field.onChange} />)} />
        <div>
          <FieldLabel htmlFor="h_is_current" className="cursor-pointer">{t("pastors.church_history.form.is_current")}</FieldLabel>
          {isCurrent && <p className="text-xs text-orange-600">{t("pastors.church_history.form.is_current_warning")}</p>}
        </div>
      </div>

      {!isCurrent && (
        <Field>
          <FieldLabel htmlFor="h_reason">{t("pastors.church_history.form.reason_for_leaving")}</FieldLabel>
          <Input id="h_reason" {...form.register("reason_for_leaving")} placeholder={t("pastors.church_history.form.reason_placeholder")} />
        </Field>
      )}

      <Field>
        <FieldLabel htmlFor="h_notes">{t("pastors.church_history.form.notes")}</FieldLabel>
        <Textarea id="h_notes" rows={2} {...form.register("notes")} />
      </Field>
    </>
  )
}

