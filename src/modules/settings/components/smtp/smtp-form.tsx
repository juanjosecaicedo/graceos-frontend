"use client";

import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SettingApi } from "@/lib/setting-api";
import { toast } from "sonner";
import { useEffect, useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import {
  getSmtpSchema,
  SMTP_DEFAULT_VALUES,
  SMTP_SETTINGS_KEYS,
  SmtpFormValues,
} from "../../validations";

export default function SmtpForm() {
  const { t } = useTranslation();

  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<SmtpFormValues>({
    resolver: zodResolver(getSmtpSchema(t)),
    defaultValues: SMTP_DEFAULT_VALUES,
  });

  const onSubmit = async (data: SmtpFormValues) => {
    try {
      const result = await SettingApi.setMultiple(data);
      if (result.success) {
        toast.success(t("settings.messages.save_success"), {
          description: t("settings.messages.smtp_save_success"),
        });
      } else {
        throw new Error("Failed to save");
      }
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : t("settings.messages.save_error"),
      );
    }
  };

  const loadConfig = async () => {
    const smtpConfig = await SettingApi.getMultiple(SMTP_SETTINGS_KEYS);
    form.reset(smtpConfig.data);
  };

  useEffect(() => {
    loadConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loading = form.formState.isSubmitting;

  return (
    <form className="space-y-4" onSubmit={form.handleSubmit(onSubmit)}>
      <FieldGroup className="space-y-4">
        <Controller
          control={form.control}
          name="smtp_host"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.smtp.host_label")}</FieldLabel>
              <Input
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder={t("settings.smtp.host_placeholder")}
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="smtp_port"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.smtp.port_label")}</FieldLabel>
              <Input
                id={field.name}
                aria-invalid={fieldState.invalid}
                type="number"
                placeholder={t("settings.smtp.port_placeholder")}
                value={field.value ?? ""}
                onChange={(e) => field.onChange(parseInt(e.target.value) || "")}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="smtp_user"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.smtp.user_label")}</FieldLabel>
              <Input
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder={t("settings.smtp.user_placeholder")}
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="smtp_password"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.smtp.pass_label")}</FieldLabel>
              <div className="relative">
                <Input
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  type={showPassword ? "text" : "password"}
                  placeholder={t("settings.smtp.pass_placeholder")}
                  {...field}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOffIcon className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <EyeIcon className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="smtp_from_email"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.smtp.from_email_label")}</FieldLabel>
              <Input
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder={t("settings.smtp.from_email_placeholder")}
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name="smtp_from_name"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("settings.smtp.from_name_label")}</FieldLabel>
              <Input
                id={field.name}
                aria-invalid={fieldState.invalid}
                placeholder={t("settings.smtp.from_name_placeholder")}
                {...field}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>

      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? `${t("common.save")}...` : t("common.save")}
      </Button>
    </form>
  );
}
