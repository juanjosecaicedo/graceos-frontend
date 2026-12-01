"use client";

import { Controller, type Path, useFormContext } from "react-hook-form";
import { Building2, Receipt } from "lucide-react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CurrencySelectField } from "@/components/form/currency-field";
import { useCostCenters } from "@/hooks/queries/useCostCenters";
import type { ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation";
import { useTranslation } from "@/context/i18n-context";

export function BillingConfigSection() {
  const form = useFormContext<ChurchConfigFormValues>();
  const { t } = useTranslation();
  const { data: costCenters = [], isLoading: loadingCostCenters } = useCostCenters();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5">
        <div className="flex size-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
          <Receipt className="size-5" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-foreground">{t("churches.config.billing.title")}</h3>
          <p className="text-xs text-muted-foreground">{t("churches.config.billing.subtitle")}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <CurrencySelectField control={form.control} name={"general.currency" as Path<ChurchConfigFormValues>} description={t("churches.config.billing.currency_desc")} />

        <Controller
          control={form.control}
          name={"general.cost_center" as Path<ChurchConfigFormValues>}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5"><Building2 className="size-3.5 text-muted-foreground" />{t("churches.config.billing.cost_center_label")}</FieldLabel>
              <Select onValueChange={(val) => field.onChange(val === "none" ? "" : val)} value={field.value?.toString() || "none"}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid} disabled={loadingCostCenters}>
                  <SelectValue placeholder={loadingCostCenters ? t("churches.config.billing.loading") : t("churches.config.billing.cost_center_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t("common.none")}</SelectItem>
                  {costCenters.map((cc) => <SelectItem key={cc.id} value={cc.id.toString()}>{cc.name} ({cc.code})</SelectItem>)}
                </SelectContent>
              </Select>
              <FieldDescription className="text-xs">{t("churches.config.billing.cost_center_desc")}</FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name={"general.income_document" as Path<ChurchConfigFormValues>}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5"><Receipt className="size-3.5 text-muted-foreground" />{t("churches.config.billing.income_doc_label")}</FieldLabel>
              <Select onValueChange={(val) => field.onChange(val === "none" ? "" : val)} value={field.value?.toString() || "none"}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder={t("churches.config.billing.income_doc_placeholder")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t("common.none")}</SelectItem>
                  <SelectItem value="RC">{t("churches.config.billing.income_doc_rc")}</SelectItem>
                  <SelectItem value="FV">{t("churches.config.billing.income_doc_fv")}</SelectItem>
                </SelectContent>
              </Select>
              <FieldDescription className="text-xs">{t("churches.config.billing.income_doc_desc")}</FieldDescription>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </div>
  );
}
