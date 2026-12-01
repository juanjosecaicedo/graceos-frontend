"use client";

import type { UseFormReturn } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import type { FinanceFormData } from "../../validations";
import type { SiigoMetadata } from "../../types";
import { SiigoVoucherField } from "../siigo-voucher-field";
import { SiigoSelectField } from "./SiigoSelectField";

interface Props {
  form: UseFormReturn<FinanceFormData>;
  metadata: SiigoMetadata;
}

export function SiigoCostCenterField({ form, metadata }: Props) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 md:grid-cols-2 mt-2">
      <SiigoSelectField
        control={form.control}
        name="finance_siigo_config.cost_center_id"
        label={t("settings.finance.siigo_cost_center_label")}
        placeholder={t("settings.finance.siigo_cost_center_placeholder")}
        options={metadata.costCenters.map((cc) => ({ value: cc.id.toString(), label: `${cc.name} (${cc.id})` }))}
      />
      <SiigoVoucherField form={form} metadata={metadata} />
    </div>
  );
}
