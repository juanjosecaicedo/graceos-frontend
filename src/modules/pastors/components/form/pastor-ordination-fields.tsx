"use client";

import { Control, Controller } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import type { PastorFormData } from "@/modules/pastors/validations";

interface Props {
  control: Control<PastorFormData>;
}

export function PastorOrdinationFields({ control }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={control}
        name="ordination_date"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("pastors.form.ordination_date")}
            </FieldLabel>
            <Input
              {...field}
              id={field.name}
              type="date"
              value={field.value ?? ""}
              aria-invalid={fieldState.invalid}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="ordination_church"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("pastors.form.ordination_church")}
            </FieldLabel>
            <Input
              {...field}
              id={field.name}
              value={field.value ?? ""}
              aria-invalid={fieldState.invalid}
              placeholder={t("pastors.form.ordination_church_placeholder")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}

