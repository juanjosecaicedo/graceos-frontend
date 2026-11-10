"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import type { CreateEventCollectionSaleInput } from "../validations";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { formatPrice } from "@/lib/utils";
import { useTranslation } from "@/context/i18n-context";
import type { EventCollectionItemResource } from "@/modules/event-collection-items/types";

interface Props {
  form: UseFormReturn<CreateEventCollectionSaleInput>;
  formId: string;
  items: EventCollectionItemResource[];
  isLoadingItems: boolean;
}

export function SaleItemFields({ form, formId, items, isLoadingItems }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={form.control}
        name="event_collection_item_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${formId}-${field.name}`}>{t("eventCollections.sales.item")}</FieldLabel>
            <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value > 0 ? field.value.toString() : ""} disabled={isLoadingItems}>
              <SelectTrigger id={`${formId}-${field.name}`}><SelectValue placeholder={t("eventCollections.sales.select_item")} /></SelectTrigger>
              <SelectContent>
                {items.map((item) => (
                  <SelectItem key={item.id} value={item.id.toString()}>
                    {item.attributes.name} <span className="text-muted-foreground">— {formatPrice(parseFloat(item.attributes.price))}</span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <div className="grid grid-cols-2 gap-4">
        <Controller
          control={form.control}
          name="quantity"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${formId}-${field.name}`}>{t("eventCollections.sales.quantity")}</FieldLabel>
              <Input id={`${formId}-${field.name}`} type="number" min={1} step={1} {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="total_price"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${formId}-${field.name}`}>{t("eventCollections.sales.total_price")}</FieldLabel>
              <Input id={`${formId}-${field.name}`} type="number" min={0} step="0.01" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <Controller
        control={form.control}
        name="sale_date"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${formId}-${field.name}`}>{t("eventCollections.sales.sale_date")}</FieldLabel>
            <Input id={`${formId}-${field.name}`} type="date" {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}
