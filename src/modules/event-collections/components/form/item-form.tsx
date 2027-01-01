"use client";

import { useId } from "react";
import { useWatch } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { BackLink } from "@/modules/sermons/components/back-link";
import { TextField } from "@/modules/sermons/components/form/text-field";
import { useItemForm } from "../../hooks/useItemForm";
import type { CollectionResource } from "../../types";
import type { ItemResource } from "../../types/inventory";
import { formatMoney } from "../../utils/format";
import { DeleteItem } from "./delete-item";
import { FormBar } from "./form-bar";
import { MoneyField } from "./money-field";
import { PhotoField } from "./photo-field";
import { VariantRows } from "./variant-rows";

export function ItemForm({ collection, item }: { collection: CollectionResource; item?: ItemResource }) {
  const { t, locale } = useTranslation();
  const thresholdId = useId();
  const { form, submit } = useItemForm(collection.id, item);
  const { control, formState: { errors, isSubmitting } } = form;
  const [variants, price] = useWatch({ control, name: ["variants", "price"] });
  const units = variants.reduce((sum, { stock }) => sum + (Number(stock) || 0), 0);

  return (
    <form noValidate onSubmit={submit} className="mx-auto flex min-h-[calc(100dvh-6rem)] w-full max-w-2xl flex-col gap-6 text-sm">
      <header className="flex flex-col gap-3">
        <BackLink href={`/${locale}/event-collections/${collection.id}?tab=inventory`} label={collection.attributes.name} />
        <h1 className="text-2xl font-bold tracking-tight">{t(item ? "eventCollections.item.edit_heading" : "eventCollections.item.create_heading")}</h1>
      </header>
      <div className="flex flex-wrap gap-5">
        <PhotoField form={form} churchId={collection.attributes.event?.church_id} />
        <div className="flex min-w-0 flex-[1_1_280px] flex-col gap-5">
          <TextField control={control} name="name" label={t("eventCollections.item.name")} placeholder={t("eventCollections.item.name_placeholder")} />
          <MoneyField control={control} name="price" label={t("eventCollections.item.price")} className="max-w-56" />
        </div>
      </div>
      <section className="flex flex-col gap-4 border-t pt-6">
        <div>
          <h2 className="text-lg font-semibold">{t("eventCollections.item.units")}</h2>
          <p className="text-pretty text-muted-foreground">{t(item ? "eventCollections.item.units_edit_help" : "eventCollections.item.units_help")}</p>
        </div>
        <VariantRows form={form} />
        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor={thresholdId}>{t("eventCollections.item.threshold_before")}</label>
          <Input id={thresholdId} {...form.register("low_stock_threshold")} aria-invalid={Boolean(errors.low_stock_threshold)} inputMode="numeric" autoComplete="off" className="h-11 w-20 bg-card tabular-nums" />
          <span>{t("eventCollections.item.threshold_after")}</span>
        </div>
      </section>
      {item && <DeleteItem collectionId={collection.id} item={item} />}
      <FormBar label={t("eventCollections.item.save")} isSaving={isSubmitting} errorCount={Object.keys(errors).length}>
        {units > 0 && price && t(units === 1 ? "eventCollections.item.summary_one" : "eventCollections.item.summary", { count: units, amount: formatMoney(units * Number(price), locale) })}
      </FormBar>
    </form>
  );
}
