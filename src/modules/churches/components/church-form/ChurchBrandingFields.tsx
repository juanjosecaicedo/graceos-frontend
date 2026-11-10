"use client";

import { Controller, type Control } from "react-hook-form";
import { Check } from "lucide-react";
import type { ChurchFormData } from "@/modules/churches/validations";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { COLORS, DEFAULT_COLOR } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  control: Control<ChurchFormData>;
}

export function ChurchBrandingFields({ control }: Props) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Controller
        control={control}
        name="email"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("churches.form.email_label")}</FieldLabel>
            <Input {...field} type="email" id={field.name} aria-invalid={fieldState.invalid} placeholder={t("churches.form.email_placeholder")} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="color"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("churches.form.color_label")}</FieldLabel>
            <div className="flex items-center gap-2 flex-wrap pt-1" role="radiogroup" aria-label={t("churches.form.color_label")}>
              {COLORS.map((c) => {
                const isSelected = (field.value || DEFAULT_COLOR).toLowerCase() === c.value.toLowerCase();
                return (
                  <button
                    key={c.value}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={c.label}
                    onClick={() => field.onChange(c.value)}
                    className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    style={{ backgroundColor: c.value, borderColor: isSelected ? "var(--foreground, #000)" : "transparent" }}
                    title={c.label}
                  >
                    {isSelected && <Check className="size-3.5 text-white drop-shadow-xs" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </div>
  );
}

