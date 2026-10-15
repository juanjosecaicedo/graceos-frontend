"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { FinanceFormData } from "../validations";
import { useTranslation } from "@/context/i18n-context";

interface DataicoConfigCardProps {
  form: UseFormReturn<FinanceFormData>;
}

export function DataicoConfigCard({ form }: DataicoConfigCardProps) {
  const { t } = useTranslation();

  return (
    <Card className="border-green-200 bg-green-50/50">
      <CardHeader>
        <CardTitle className="text-base">
          {t("settings.finance.dataico_title")}
        </CardTitle>
        <CardDescription>
          {t("settings.finance.dataico_description")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FieldGroup className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Controller
              control={form.control}
              name="finance_dataico_config.account_id"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("settings.finance.dataico_account_id_label")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t(
                      "settings.finance.dataico_account_id_placeholder",
                    )}
                    {...field}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
            <Controller
              control={form.control}
              name="finance_dataico_config.auth_token"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("settings.finance.dataico_auth_token_label")}
                  </FieldLabel>
                  <Input
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    type="password"
                    placeholder={t(
                      "settings.finance.dataico_auth_token_placeholder",
                    )}
                    {...field}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>
          <Controller
            control={form.control}
            name="finance_dataico_config.user_email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("settings.finance.dataico_user_email_label")}
                </FieldLabel>
                <Input
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder={t(
                    "settings.finance.dataico_user_email_placeholder",
                  )}
                  {...field}
                />
                {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
