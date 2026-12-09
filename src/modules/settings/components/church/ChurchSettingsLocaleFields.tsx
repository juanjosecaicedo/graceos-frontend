"use client";

import { useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Controller, type UseFormReturn } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { locales } from "@/config/i18n";
import { useTranslation } from "@/context/i18n-context";
import type { ChurchSettingsFormData } from "../../validations";
import { TIMEZONES } from "./timezones";
import { SettingsCard } from "../layout/settings-card";

export function ChurchSettingsLocaleFields({ form }: { form: UseFormReturn<ChurchSettingsFormData> }) {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const handleLanguageChange = (newLocale: string) => {
    startTransition(() => {
      const pathParts = pathname.split("/");
      pathParts[1] = newLocale;
      form.setValue("system_language", newLocale);
      router.push(pathParts.join("/"));
    });
  };

  return (
    <SettingsCard title={t("settings.church.region_title")} description={t("settings.church.region_description")}>
    <div className="grid gap-4 md:grid-cols-2">
      <Controller
        control={form.control}
        name="system_timezone"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("settings.church.timezone_label")}</FieldLabel>
            <Select onValueChange={field.onChange} value={field.value}>
              <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}><SelectValue /></SelectTrigger>
              <SelectContent className="max-h-[300px]">
                {TIMEZONES.map(({ value, label }) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="system_language"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("common.language")}</FieldLabel>
            <Select onValueChange={handleLanguageChange} value={field.value} disabled={isPending}>
              <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                <SelectValue placeholder={isPending ? t("settings.stats.loading") : undefined} />
              </SelectTrigger>
              <SelectContent>
                {locales.map((loc) => (
                  <SelectItem key={loc} value={loc}>
                    {loc === "es" ? t("settings.stats.spanish") : t("settings.stats.english")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </div>
    </SettingsCard>
  );
}
