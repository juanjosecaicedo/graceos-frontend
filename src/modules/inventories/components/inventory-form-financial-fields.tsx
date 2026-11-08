"use client";

import { UseFormReturn } from "react-hook-form";
import PriceField from "@/components/form/price-field";
import DateField from "@/components/form/date-field";
import MemberMultiSelectField, { MemberMultiSelectItem } from "@/components/form/member-multi-select-field";
import { InventoryFormData } from "../validations";

interface Props {
  form: UseFormReturn<InventoryFormData>;
  initialResponsibles?: MemberMultiSelectItem[];
  isSubmitting?: boolean;
  t: (key: string) => string;
}

export function InventoryFormFinancialFields({
  form,
  initialResponsibles = [],
  isSubmitting = false,
  t,
}: Props) {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <PriceField
          form={form}
          name="acquisition_value"
          label={`${t("inventories.fields.acquisition_value")} *`}
          placeholder="0.00"
          disabled={isSubmitting}
        />
        <DateField
          form={form}
          name="acquisition_date"
          label={t("inventories.fields.acquisition_date")}
          placeholder={t("forms.date_field.placeholder")}
          disabled={isSubmitting}
        />
        <DateField
          form={form}
          name="expiration_date"
          label={t("inventories.fields.expiration_date")}
          placeholder={t("forms.date_field.placeholder")}
          disabled={isSubmitting}
        />
      </div>

      <MemberMultiSelectField
        form={form}
        name="responsible"
        label={t("inventories.fields.responsible")}
        placeholder={t("inventories.fields.responsible_placeholder")}
        initialMembers={initialResponsibles}
        disabled={isSubmitting}
      />
    </>
  );
}

