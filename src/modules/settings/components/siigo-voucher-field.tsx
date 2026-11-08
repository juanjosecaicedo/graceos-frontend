"use client";

import { UseFormReturn, Controller } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { FinanceFormData } from "../validations";
import { SiigoMetadata } from "../types";

interface SiigoVoucherFieldProps {
  form: UseFormReturn<FinanceFormData>;
  metadata: SiigoMetadata;
}

export function SiigoVoucherField({ form, metadata }: SiigoVoucherFieldProps) {
  const { t } = useTranslation();

  return (
    <Controller
      control={form.control}
      name="finance_siigo_config.voucher_document_id"
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>
            {t("settings.finance.siigo_voucher_doc_label")}
          </FieldLabel>
          <Select
            onValueChange={(val) => field.onChange(parseInt(val, 10))}
            value={field.value ? field.value.toString() : undefined}
          >
            <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
              <SelectValue
                placeholder={t("settings.finance.siigo_voucher_doc_placeholder")}
              />
            </SelectTrigger>
            <SelectContent>
              {metadata.documentTypes
                .filter((d) => d.type === "RC")
                .map((doc) => (
                  <SelectItem key={doc.id} value={doc.id.toString()}>
                    {doc.name} ({doc.id})
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

