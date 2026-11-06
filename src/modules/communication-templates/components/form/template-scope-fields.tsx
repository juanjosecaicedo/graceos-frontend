"use client";

import { Control, Controller } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import ChruchComboboxField from "@/components/church-field";
import { useTranslation } from "@/context/i18n-context";
import type { CommunicationTemplateFormData } from "@/modules/communication-templates/validations";
import { TemplateSelectField } from "./template-select-field";

interface TemplateScopeFieldsProps {
  control: Control<CommunicationTemplateFormData>;
}

export function TemplateScopeFields({ control }: TemplateScopeFieldsProps) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <TemplateSelectField
        control={control}
        name="locale"
        label={t("communication_templates.form.locale_label")}
        placeholder={t("communication_templates.form.locale_placeholder")}
        options={[
          {
            value: "es",
            label: t("communication_templates.form.locale_option_es"),
          },
        ]}
      />

      <Controller
        control={control}
        name="church_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name} className="text-xs font-semibold">
              {t("communication_templates.form.church_label")}
            </FieldLabel>
            <ChruchComboboxField
              type="openField"
              aria-invalid={fieldState.invalid}
              value={field.value ? Number(field.value) : undefined}
              onChange={(val) =>
                field.onChange(val ? Number(val) : undefined)
              }
              placeholder={t("communication_templates.form.church_placeholder")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </div>
  );
}

