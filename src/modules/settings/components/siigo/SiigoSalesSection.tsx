"use client";

import type { UseFormReturn } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import type { FinanceFormData } from "../../validations";
import type { SiigoMetadata } from "../../types";
import { SiigoSelectField } from "./SiigoSelectField";

interface Props {
  form: UseFormReturn<FinanceFormData>;
  metadata: SiigoMetadata;
  onLoadPaymentTypes: (docTypeOrId: string | number) => Promise<void>;
}

export function SiigoSalesSection({ form, metadata, onLoadPaymentTypes }: Props) {
  const { t } = useTranslation();

  return (
    <div className="space-y-4 pt-2">
      <h3 className="text-sm font-semibold text-blue-800 border-b border-blue-100 pb-1">
        {t("settings.finance.siigo_sales_title")}
      </h3>
      <div className="grid gap-4 md:grid-cols-3">
        <SiigoSelectField
          control={form.control}
          name="finance_siigo_config.invoice_document_id"
          label={t("settings.finance.siigo_invoice_doc_label")}
          placeholder={t("settings.finance.siigo_invoice_doc_placeholder")}
          options={metadata.documentTypes.filter((d) => d.type === "FV").map((d) => ({ value: d.id.toString(), label: `${d.name} (${d.id})` }))}
          onExtraChange={() => onLoadPaymentTypes("FV")}
        />
        <SiigoSelectField
          control={form.control}
          name="finance_siigo_config.seller_id"
          label={t("settings.finance.siigo_seller_label")}
          placeholder={t("settings.finance.siigo_seller_placeholder")}
          options={metadata.users.map((u) => ({ value: u.id.toString(), label: `${u.first_name} ${u.last_name}` }))}
        />
        <SiigoSelectField
          control={form.control}
          name="finance_siigo_config.payment_id"
          label={t("settings.finance.siigo_payment_label")}
          placeholder={t("settings.finance.siigo_payment_placeholder")}
          options={metadata.paymentTypes.map((p) => ({ value: p.id.toString(), label: p.name }))}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <SiigoSelectField
          control={form.control}
          name="finance_siigo_config.tax_id"
          label={t("settings.finance.siigo_tax_label")}
          placeholder={t("settings.finance.siigo_tax_placeholder")}
          options={metadata.taxes.map((tax) => ({ value: tax.id.toString(), label: `${tax.name} (${tax.percentage}%)` }))}
        />
        <SiigoSelectField
          control={form.control}
          name="finance_siigo_config.product_code"
          label={t("settings.finance.siigo_product_label")}
          placeholder={t("settings.finance.siigo_product_placeholder")}
          options={metadata.items.map((item) => ({ value: item.code, label: `${item.name} (${item.code})` }))}
          isNumber={false}
        />
      </div>
    </div>
  );
}
