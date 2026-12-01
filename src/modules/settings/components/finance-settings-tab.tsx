"use client";

import { useWatch, type UseFormReturn } from "react-hook-form";
import { DollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FieldGroup } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import type { FinanceFormData } from "../validations";
import type { SiigoMetadata } from "../types";
import { DataicoConfigCard } from "./dataico-config-card";
import { SiigoConfigCard } from "./siigo-config-card";
import { FinanceBaseFields } from "./finance/FinanceBaseFields";
import { FinanceBillingSoftwareField } from "./finance/FinanceBillingSoftwareField";

interface FinanceSettingsTabProps {
  form: UseFormReturn<FinanceFormData>;
  onSubmit: (data: FinanceFormData) => Promise<void>;
  siigoMetadata: SiigoMetadata;
  loadingSiigoMetadata: boolean;
  onLoadSiigoMetadata: () => void;
  onLoadSiigoPaymentTypes: (docTypeOrId: string | number) => Promise<void>;
}

export function FinanceSettingsTab({
  form, onSubmit, siigoMetadata, loadingSiigoMetadata, onLoadSiigoMetadata, onLoadSiigoPaymentTypes,
}: FinanceSettingsTabProps) {
  const { t } = useTranslation();
  const billingSoftware = useWatch({ control: form.control, name: "finance_billing_software" });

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
            <FinanceBaseFields control={form.control} />
            <Separator />
            <h2 className="text-sm font-semibold">{t("settings.finance.billing_config_title")}</h2>
            <FinanceBillingSoftwareField control={form.control} />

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
            {form.formState.isSubmitting ? t("common.save") + "..." : t("common.save")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
