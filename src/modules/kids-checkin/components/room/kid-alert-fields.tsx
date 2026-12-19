"use client";

import { Control, Controller, useWatch } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { useTranslation } from "@/context/i18n-context";
import { KID_ALERT_REASONS } from "../../types";
import { KidAlertFormValues } from "../../validations/alert";

export function KidAlertFields({ control }: { control: Control<KidAlertFormValues> }) {
  const { t } = useTranslation();
  const reason = useWatch({ control, name: "reason" });

  return (
    <>
      <Controller
        control={control}
        name="reason"
        render={({ field }) => (
          <RadioGroup value={field.value} onValueChange={field.onChange} className="gap-2">
            {KID_ALERT_REASONS.map((value) => (
              <label key={value} className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-3">
                <RadioGroupItem value={value} />
                <span className="text-sm">{t(`kids_checkin.alert_reason.${value}`)}</span>
              </label>
            ))}
          </RadioGroup>
        )}
      />
      {reason === "other" && (
        <Controller
          control={control}
          name="message"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="alert-message">{t("kids_checkin.room.alert_message")}</FieldLabel>
              <Textarea {...field} id="alert-message" rows={2} aria-invalid={fieldState.invalid} />
              {fieldState.error && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      )}
    </>
  );
}
