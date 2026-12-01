"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import type { EventFormData } from "@/modules/events/validations";
import { useTranslation } from "@/context/i18n-context";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import PriceField from "@/components/form/price-field";
import { CurrencySelectField } from "@/components/forms/CurrencySelectField";
import { DollarSign } from "lucide-react";

interface Props {
  form: UseFormReturn<EventFormData>;
  watchedIsPaid?: boolean;
  watchedCurrency?: string;
}

export function EventPaymentSection({
  form,
  watchedIsPaid,
  watchedCurrency,
}: Props) {
  const { t } = useTranslation();

  return (
    <Card className="border border-border/80 shadow-xs">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DollarSign className="h-5 w-5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <CardTitle className="text-base font-semibold">
              {t("events.form.payment_section_title")}
            </CardTitle>
          </div>
          <Controller
            control={form.control}
            name="is_paid"
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Label htmlFor={field.name} className="text-sm font-normal text-muted-foreground cursor-pointer">
                  {t("events.form.is_paid_label")}
                </Label>
                <Switch id={field.name} checked={field.value} onCheckedChange={field.onChange} aria-label={t("events.form.is_paid_label")} />
              </div>
            )}
          />
        </div>
        <CardDescription>{t("events.form.is_paid_description")}</CardDescription>
      </CardHeader>

      {watchedIsPaid && (
        <CardContent className="space-y-4 pt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <PriceField form={form} name="price" label={t("events.form.price_label")} placeholder={t("events.form.price_placeholder")} currency={watchedCurrency || "COP"} />
            <CurrencySelectField form={form} name="currency" label={t("events.form.currency_label")} />
          </div>
        </CardContent>
      )}
    </Card>
  );
}
