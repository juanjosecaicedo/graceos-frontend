"use client";

import { useState } from "react";
import { Controller, type Control } from "react-hook-form";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import type { SmtpFormValues } from "../../validations";

export function SmtpConnectionFields({ control }: { control: Control<SmtpFormValues> }) {
  const { t } = useTranslation();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <>
      <Controller
        control={control}
        name="smtp_host"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("settings.smtp.host_label")}</FieldLabel>
            <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.smtp.host_placeholder")} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="smtp_port"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("settings.smtp.port_label")}</FieldLabel>
            <Input
              id={field.name} aria-invalid={fieldState.invalid} type="number" placeholder={t("settings.smtp.port_placeholder")}
              value={field.value ?? ""} onChange={(e) => field.onChange(parseInt(e.target.value) || "")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="smtp_user"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("settings.smtp.user_label")}</FieldLabel>
            <Input id={field.name} aria-invalid={fieldState.invalid} placeholder={t("settings.smtp.user_placeholder")} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="smtp_password"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("settings.smtp.pass_label")}</FieldLabel>
            <div className="relative">
              <Input id={field.name} aria-invalid={fieldState.invalid} type={showPassword ? "text" : "password"} placeholder={t("settings.smtp.pass_placeholder")} {...field} />
              <Button type="button" variant="ghost" size="sm" className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOffIcon className="h-4 w-4 text-muted-foreground" /> : <EyeIcon className="h-4 w-4 text-muted-foreground" />}
              </Button>
            </div>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}
