"use client";

import { useWatch, type UseFormReturn } from "react-hook-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { FieldGroup } from "@/components/ui/field";
import type { FinanceFormData } from "../validations";
import type { SiigoMetadata } from "../types";
import { useTranslation } from "@/context/i18n-context";
import { SiigoCredentialsSection } from "./siigo/SiigoCredentialsSection";
import { SiigoCostCenterField } from "./siigo/SiigoCostCenterField";
import { SiigoSalesSection } from "./siigo/SiigoSalesSection";
import { SiigoPurchasesSection } from "./siigo/SiigoPurchasesSection";

interface SiigoConfigCardProps {
  form: UseFormReturn<FinanceFormData>;
  metadata: SiigoMetadata;
  loadingMetadata: boolean;
  onLoadMetadata: () => void;
  onLoadPaymentTypes: (docTypeOrId: string | number) => Promise<void>;
}

export function SiigoConfigCard({
  form, metadata, loadingMetadata, onLoadMetadata, onLoadPaymentTypes,
}: SiigoConfigCardProps) {
  const { t } = useTranslation();
  const username = useWatch({ control: form.control, name: "finance_siigo_config.username" });
  const accessKey = useWatch({ control: form.control, name: "finance_siigo_config.access_key" });
  const hasMetadata = metadata.documentTypes.length > 0;

  return (
    <Card className="border-blue-200 bg-blue-50/50">
      <CardHeader>
        <CardTitle className="text-base">{t("settings.finance.siigo_title")}</CardTitle>
        <CardDescription>{t("settings.finance.siigo_description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <FieldGroup className="space-y-4">
          <SiigoCredentialsSection
            form={form}
            username={username}
            accessKey={accessKey}
            loadingMetadata={loadingMetadata}
            onLoadMetadata={onLoadMetadata}
          />
          {hasMetadata && (
            <>
              <Separator />
              <div className="space-y-6">
                <SiigoCostCenterField form={form} metadata={metadata} />
                <SiigoSalesSection form={form} metadata={metadata} onLoadPaymentTypes={onLoadPaymentTypes} />
                <SiigoPurchasesSection form={form} metadata={metadata} onLoadPaymentTypes={onLoadPaymentTypes} />
              </div>
            </>
          )}
        </FieldGroup>
      </CardContent>
    </Card>
  );
}
