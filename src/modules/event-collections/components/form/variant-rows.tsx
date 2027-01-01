"use client";

import { X } from "lucide-react";
import { useFieldArray, type UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { NEW_VARIANT } from "../../hooks/useItemForm";
import type { ItemFormValues } from "../../validations";

export function VariantRows({ form }: { form: UseFormReturn<ItemFormValues> }) {
  const { t } = useTranslation();
  const { control, register, formState: { errors } } = form;
  const { fields, append, remove } = useFieldArray({ control, name: "variants" });
  const nameLabel = t("eventCollections.item.variant");

  return (
    <div className="flex flex-col gap-3">
      <div aria-hidden="true" className="flex gap-2.5 font-semibold">
        <span className="flex-1">{nameLabel}</span><span className="w-24">{t("eventCollections.item.units")}</span>{fields.length > 1 && <span className="w-11" />}
      </div>
      {fields.map((row, index) => {
        const { name, stock } = errors.variants?.[index] ?? {};
        return (
          <div key={row.id} className="flex flex-col gap-1.5">
            <div className="flex items-center gap-2.5">
              <Input
                {...register(`variants.${index}.name`)}
                aria-label={`${nameLabel} ${index + 1}`}
                aria-invalid={Boolean(name)}
                placeholder={fields.length === 1 ? t("eventCollections.item.variant_optional") : undefined}
                autoComplete="off"
                className="h-11 min-w-0 flex-1 bg-card"
              />
              <Input
                {...register(`variants.${index}.stock`)}
                aria-label={`${t("eventCollections.item.units")} ${index + 1}`}
                aria-invalid={Boolean(stock)}
                readOnly={row.variant_id !== null}
                inputMode="numeric"
                autoComplete="off"
                className="h-11 w-24 bg-card tabular-nums read-only:bg-muted read-only:text-muted-foreground"
              />
              {fields.length > 1 && (
                <Button type="button" variant="ghost" size="icon" className="size-11 text-muted-foreground" aria-label={t("eventCollections.item.remove_variant", { number: index + 1 })} onClick={() => remove(index)}>
                  <X aria-hidden="true" />
                </Button>
              )}
            </div>
            {(name || stock) && <FieldError errors={[name, stock]} />}
          </div>
        );
      })}
      <Button type="button" variant="outline" className="h-11 self-start font-semibold sm:h-10" onClick={() => append(NEW_VARIANT)}>{t("eventCollections.item.add_variant")}</Button>
    </div>
  );
}
