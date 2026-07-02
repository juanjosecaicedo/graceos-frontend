'use client'

import { useFormContext, Controller } from "react-hook-form"
import { Label } from "@/components/ui/label"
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
        <Label>{t("members.form_fields.additional.emergency_contact")}</Label>
        <div className="grid grid-cols-3 gap-3">
          <div className="space-y-2">
            <Label htmlFor="emergencyName" className="text-xs text-muted-foreground">
              {t("members.form_fields.additional.emergency_name") || "Nombre"}
            </Label>
            <Input
              id="emergencyName"
              {...form.register("additional.emergencyContact.name")}
              placeholder={t("members.form_fields.additional.emergency_name_placeholder") || "Ej. María Rodríguez"}
              className={errors?.emergencyContact?.name ? "border-red-500" : ""}
            />
            {errors?.emergencyContact?.name && (
              <p className="text-sm text-red-500">{errors.emergencyContact.name.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="emergencyPhone" className="text-xs text-muted-foreground">
              {t("members.form_fields.additional.emergency_phone") || "Teléfono"}
            </Label>
            <Controller
              name="additional.emergencyContact.phone"
              control={form.control}
              render={({ field }) => (
                <PhoneInput
                  defaultCountry="CO"
                  placeholder={t("members.form_fields.additional.emergency_phone_placeholder") || "Ej. 3209876543"}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emergencyRelationship" className="text-xs text-muted-foreground">
              {t("members.form_fields.additional.emergency_relationship") || "Parentesco"}
            </Label>
            <Input
              id="emergencyRelationship"
              {...form.register("additional.emergencyContact.relationship")}
              placeholder={t("members.form_fields.additional.emergency_relationship_placeholder") || "Ej. Esposo/a, Hijo/a"}
            />
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="status">{t("members.form_fields.additional.member_status")}</Label>
        <Select
          value={form.watch("additional.status")}
          onValueChange={(value) => form.setValue("additional.status", value as MemberFormValues["additional"]["status"])}
        >
          <SelectTrigger>
            <SelectValue placeholder={t("members.form_fields.additional.select_status")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">{t("members.filters.active")}</SelectItem>
            <SelectItem value="inactive">{t("members.filters.inactive")}</SelectItem>
            <SelectItem value="transferred">{t("members.filters.transferred")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">{t("members.form_fields.additional.notes")}</Label>
        <Textarea
          id="notes"
          placeholder={t("members.form_fields.additional.notes_placeholder")}
          rows={4}
          {...form.register("additional.notes")}
        />
      </div>
    </div>
  )
}
