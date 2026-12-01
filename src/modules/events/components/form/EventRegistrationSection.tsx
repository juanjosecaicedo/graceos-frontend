"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import type { EventFormData } from "@/modules/events/validations";
import { useTranslation } from "@/context/i18n-context";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import DateTimeField from "@/components/form/date-time-field";
import { EventGuestPublicSwitches } from "./EventGuestPublicSwitches";
import { Users } from "lucide-react";

interface Props {
  form: UseFormReturn<EventFormData>;
  watchedRequiresRegistration?: boolean;
  watchedRegStartDate?: string | null;
}

export function EventRegistrationSection({
  form,
  watchedRequiresRegistration,
  watchedRegStartDate,
}: Props) {
  const { t } = useTranslation();

  return (
    <Card className="border border-border/80 shadow-xs">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <CardTitle className="text-base font-semibold">
              {t("events.form.registration_section_title")}
            </CardTitle>
          </div>
          <Controller
            control={form.control}
            name="requires_registration"
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Label htmlFor={field.name} className="text-sm font-normal text-muted-foreground cursor-pointer">
                  {t("events.form.requires_registration_label")}
                </Label>
                <Switch id={field.name} checked={field.value} onCheckedChange={field.onChange} />
              </div>
            )}
          />
        </div>
        <CardDescription>{t("events.form.registration_section_desc")}</CardDescription>
      </CardHeader>

      {watchedRequiresRegistration && (
        <CardContent className="space-y-4 pt-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            <DateTimeField form={form} name="registration_start_date" label={t("events.form.reg_start_label")} />
            <DateTimeField
              form={form}
              name="registration_end_date"
              label={t("events.form.reg_end_label")}
              minDate={watchedRegStartDate ? new Date(watchedRegStartDate) : undefined}
            />
            <Controller
              control={form.control}
              name="max_capacity"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>{t("events.form.max_capacity_label")}</FieldLabel>
                  <Input
                    id={field.name}
                    type="number"
                    placeholder={t("events.form.max_capacity_unlimited_placeholder")}
                    value={field.value ?? ""}
                    onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />
          </div>

          <EventGuestPublicSwitches form={form} />
        </CardContent>
      )}
    </Card>
  );
}
