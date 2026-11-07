"use client";

import Image from "next/image";
import { Controller, UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { DollarSign } from "lucide-react";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { FinanceFormData } from "../validations";
import { SiigoMetadata } from "../types";
import { DataicoConfigCard } from "./dataico-config-card";
import { SiigoConfigCard } from "./siigo-config-card";
import { CurrencySelectField } from "@/components/forms/CurrencySelectField";
import { useTranslation } from "@/context/i18n-context";

// Hoisted to module level — rendering-hoist-jsx
const FINANCE_SOFTWARE_OPTIONS = [
  {
    label: "Dataico",
    value: "dataico",
    imageUrl: "https://app.dataico.com/svg/dataico-logo.svg",
  },
  {
    label: "Siigo",
    value: "siigo",
    imageUrl:
      "https://www.siigo.com/_next/static/media/logo-slogan.0859d43c.webp",
  },
];

interface FinanceSettingsTabProps {
  form: UseFormReturn<FinanceFormData>;
  onSubmit: (data: FinanceFormData) => Promise<void>;
  siigoMetadata: SiigoMetadata;
  loadingSiigoMetadata: boolean;
  onLoadSiigoMetadata: () => void;
  onLoadSiigoPaymentTypes: (docTypeOrId: string | number) => Promise<void>;
}

export function FinanceSettingsTab({
  form,
  onSubmit,
  siigoMetadata,
  loadingSiigoMetadata,
  onLoadSiigoMetadata,
  onLoadSiigoPaymentTypes,
}: FinanceSettingsTabProps) {
  const { t } = useTranslation();
  const billingSoftware = form.watch("finance_billing_software");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <DollarSign className="h-5 w-5" />
          <span>{t("settings.finance.title")}</span>
        </CardTitle>
        <CardDescription>{t("settings.finance.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FieldGroup className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <CurrencySelectField
                control={form.control}
                name="finance_currency"
                label={t("settings.finance.currency_label")}
                placeholder={t("settings.finance.currency_placeholder")}
              />
              <Controller
                control={form.control}
                name="finance_tithe_percentage"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>{t("settings.finance.tithe_label")}</FieldLabel>
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      type="number"
                      min="0"
                      max="100"
                      {...field}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>

            <Separator />

            <Controller
              control={form.control}
              name="finance_enable_online_donations"
              render={({ field, fieldState }) => (
                <Field
                  orientation="horizontal"
                  data-invalid={fieldState.invalid}
                  className="flex items-center justify-between"
                >
                  <FieldContent className="space-y-0.5">
                    <FieldLabel htmlFor={field.name}>
                      {t("settings.finance.online_donations_label")}
                    </FieldLabel>
                    <FieldDescription>
                      {t("settings.finance.online_donations_description")}
                    </FieldDescription>
                  </FieldContent>
                  <Switch
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Separator />
            <h2 className="text-sm font-semibold">
              {t("settings.finance.billing_config_title")}
            </h2>

            <Controller
              control={form.control}
              name="finance_billing_software"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("settings.finance.software_label")}
                  </FieldLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} className="w-full">
                      <SelectValue
                        placeholder={t(
                          "settings.finance.billing_software_placeholder",
                        )}
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {FINANCE_SOFTWARE_OPTIONS.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <Image
                            width={25}
                            height={25}
                            src={option.imageUrl}
                            alt={option.label}
                            className="h-4 w-4"
                          />{" "}
                          <span>{option.label}</span>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FieldDescription>
                    {t("settings.finance.billing_software_description")}
                  </FieldDescription>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            {billingSoftware === "dataico" && <DataicoConfigCard form={form} />}

            {billingSoftware === "siigo" && (
              <SiigoConfigCard
                form={form}
                metadata={siigoMetadata}
                loadingMetadata={loadingSiigoMetadata}
                onLoadMetadata={onLoadSiigoMetadata}
                onLoadPaymentTypes={onLoadSiigoPaymentTypes}
              />
            )}
          </FieldGroup>

          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting
              ? t("common.save") + "..."
              : t("common.save")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
