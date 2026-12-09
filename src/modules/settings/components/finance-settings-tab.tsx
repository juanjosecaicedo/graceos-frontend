"use client";

import { useWatch, type UseFormReturn } from "react-hook-form";
import { FieldGroup } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import type { FinanceFormData } from "../validations";
import type { SiigoMetadata } from "../types";
import { DataicoConfigCard } from "./dataico-config-card";
import { SiigoConfigCard } from "./siigo-config-card";
import { FinanceBaseFields } from "./finance/FinanceBaseFields";
import { FinanceBillingSoftwareField } from "./finance/FinanceBillingSoftwareField";
import { SettingsCard } from "./layout/settings-card";
import { SettingsFormSection } from "./layout/settings-form-section";

const LABELS = {
  finance_currency: "settings.finance.currency_label",
  finance_billing_software: "settings.finance.software_label",
  finance_dataico_config: "settings.finance.dataico_title",
  finance_siigo_config: "settings.finance.siigo_title",
};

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
    <SettingsFormSection form={form} labels={LABELS} onSubmit={onSubmit}>
      <SettingsCard title={t("settings.finance.currency_title")} description={t("settings.finance.currency_description")}>
        <FinanceBaseFields control={form.control} />
      </SettingsCard>
      <SettingsCard title={t("settings.finance.billing_config_title")} description={t("settings.finance.billing_software_description")}>
        <FieldGroup className="gap-6">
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
      </SettingsCard>
    </SettingsFormSection>
  );
}
