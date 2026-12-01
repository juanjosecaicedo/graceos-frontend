"use client";

import { Control, Controller } from "react-hook-form";
import type { NewBelieverFormData } from "@/modules/members/validations/newBelieverValidation";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";

export function NewBelieverContactFields({ control }: { control: Control<NewBelieverFormData> }) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Controller control={control} name="gender" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel>{t("members.new_believer_dialog.gender")}</FieldLabel>
            <Select value={field.value ?? "none"} onValueChange={(v) => field.onChange(v === "none" ? undefined : (v as "male" | "female"))}>
              <SelectTrigger aria-invalid={fieldState.invalid}><SelectValue placeholder={t("members.new_believer_dialog.select_gender")} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t("members.new_believer_dialog.unspecified")}</SelectItem>
                <SelectItem value="male">{t("members.new_believer_dialog.male")}</SelectItem>
                <SelectItem value="female">{t("members.new_believer_dialog.female")}</SelectItem>
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
        <Controller control={control} name="membership_date" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="nb_date">{t("members.new_believer_dialog.decision_date")}</FieldLabel>
            <Input id="nb_date" type="date" aria-invalid={fieldState.invalid} {...field} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
      </div>
      <Controller control={control} name="address" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="nb_address">{t("members.new_believer_dialog.address")}</FieldLabel>
          <Input id="nb_address" aria-invalid={fieldState.invalid} {...field} value={field.value ?? ""} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
      <Controller control={control} name="notes" render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor="nb_notes">{t("members.new_believer_dialog.notes")}</FieldLabel>
          <Textarea id="nb_notes" rows={2} placeholder={t("members.new_believer_dialog.notes_placeholder")} aria-invalid={fieldState.invalid} {...field} value={field.value ?? ""} />
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )} />
    </>
  );
}

