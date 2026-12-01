"use client";

import { Control, Controller } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import type { CommunicationTemplateFormData } from "@/modules/communication-templates/validations";

interface TemplateHeaderFieldsProps {
  control: Control<CommunicationTemplateFormData>;
  isWhatsapp: boolean;
}

export function TemplateHeaderFields({
  control,
  isWhatsapp,
}: TemplateHeaderFieldsProps) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name} className="text-xs font-semibold">
              {t("communication_templates.form.name_label")}
            </FieldLabel>
            <Input
              {...field}
              id={field.name}
              aria-invalid={fieldState.invalid}
              placeholder={t("communication_templates.form.name_placeholder")}
              className="text-xs"
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      {!isWhatsapp && (
        <Controller
          control={control}
          name="subject"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel
                htmlFor={field.name}
                className="text-xs font-semibold"
              >
                {t("communication_templates.form.subject_label")}
              </FieldLabel>
              <Input
                {...field}
                value={field.value ?? ""}
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder={t(
                  "communication_templates.form.subject_placeholder",
                )}
                className="text-xs font-mono"
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      )}
    </>
  );
}

