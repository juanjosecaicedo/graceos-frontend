'use client'

import { useFormContext, Controller } from "react-hook-form"
import { Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PhoneInput } from "@/components/ui/phone-input"
import type { MemberFormValues } from "../../validations/memberFormValidation"
import { useTranslation } from "@/context/i18n-context"

export default function AdditionalInfoForm() {
  const form = useFormContext<MemberFormValues>()
  const errors = form.formState.errors.additional
  const { t } = useTranslation()

  return (
    <div className="space-y-4">
      <div className="space-y-3">
        <FieldLabel className="text-sm font-semibold">{t("members.form_fields.additional.emergency_contact")}</FieldLabel>
        <div className="grid grid-cols-3 gap-3">
          <Field data-invalid={!!errors?.emergencyContact?.name}>
            <FieldLabel htmlFor="emergencyName" className="text-xs text-muted-foreground">
              {t("members.form_fields.additional.emergency_name") || "Nombre"}
            </FieldLabel>
            <Input
              id="emergencyName"
              {...form.register("additional.emergencyContact.name")}
              placeholder={t("members.form_fields.additional.emergency_name_placeholder") || "Ej. María Rodríguez"}
              aria-invalid={!!errors?.emergencyContact?.name}
            />
            {errors?.emergencyContact?.name && (
              <FieldError errors={[errors.emergencyContact.name]} />
            )}
          </Field>
          <Controller
            name="additional.emergencyContact.phone"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="emergencyPhone" className="text-xs text-muted-foreground">
                  {t("members.form_fields.additional.emergency_phone") || "Teléfono"}
                </FieldLabel>
                <PhoneInput
                  id="emergencyPhone"
                  defaultCountry="CO"
                  placeholder={t("members.form_fields.additional.emergency_phone_placeholder") || "Ej. 3209876543"}
                  value={field.value}
                  onChange={field.onChange}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
          <Field data-invalid={!!errors?.emergencyContact?.relationship}>
            <FieldLabel htmlFor="emergencyRelationship" className="text-xs text-muted-foreground">
              {t("members.form_fields.additional.emergency_relationship") || "Parentesco"}
            </FieldLabel>
            <Input
              id="emergencyRelationship"
              {...form.register("additional.emergencyContact.relationship")}
              placeholder={t("members.form_fields.additional.emergency_relationship_placeholder") || "Ej. Esposo/a, Hijo/a"}
              aria-invalid={!!errors?.emergencyContact?.relationship}
            />
            {errors?.emergencyContact?.relationship && (
              <FieldError errors={[errors.emergencyContact.relationship]} />
            )}
          </Field>
        </div>
      </div>

      <Controller
        name="additional.status"
        control={form.control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="additional-status">{t("members.form_fields.additional.member_status")}</FieldLabel>
            <Select
              value={field.value}
              onValueChange={field.onChange}
            >
              <SelectTrigger id="additional-status" aria-invalid={fieldState.invalid}>
                <SelectValue placeholder={t("members.form_fields.additional.select_status")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="active">{t("members.filters.active")}</SelectItem>
                <SelectItem value="inactive">{t("members.filters.inactive")}</SelectItem>
                <SelectItem value="transferred">{t("members.filters.transferred")}</SelectItem>
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Field data-invalid={!!errors?.notes}>
        <FieldLabel htmlFor="notes">{t("members.form_fields.additional.notes")}</FieldLabel>
        <Textarea
          id="notes"
          placeholder={t("members.form_fields.additional.notes_placeholder")}
          rows={4}
          {...form.register("additional.notes")}
          aria-invalid={!!errors?.notes}
        />
        {errors?.notes && <FieldError errors={[errors.notes]} />}
      </Field>
    </div>
  )
}
