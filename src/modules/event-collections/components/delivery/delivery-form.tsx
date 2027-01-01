"use client";

import { Controller, useWatch } from "react-hook-form";
import { useTranslation } from "@/context/i18n-context";
import { FilterButtons } from "@/modules/attendances/components/filter-buttons";
import { BackLink } from "@/modules/sermons/components/back-link";
import { ChurchField } from "@/modules/sermons/components/form/church-field";
import { TextField } from "@/modules/sermons/components/form/text-field";
import { useDeliveryForm } from "../../hooks/useDeliveryForm";
import { DELIVERY_TYPES, type DeliveryMethodResource } from "../../types/delivery";
import { FormBar } from "../form/form-bar";
import { MoneyField } from "../form/money-field";
import { SwitchField } from "../form/switch-field";
import { DeleteDelivery } from "./delete-delivery";

export function DeliveryForm({ method }: { method?: DeliveryMethodResource }) {
  const { t, locale } = useTranslation();
  const { form: { control, formState: { errors, isSubmitting } }, submit } = useDeliveryForm(method);
  const type = useWatch({ control, name: "type" });
  const typeLabel = t("eventCollections.delivery.type");

  return (
    <form noValidate onSubmit={submit} className="mx-auto flex min-h-[calc(100dvh-6rem)] w-full max-w-2xl flex-col gap-6 text-sm">
      <header className="flex flex-col gap-3">
        <BackLink href={`/${locale}/event-collections/delivery`} label={t("eventCollections.delivery.title")} />
        <h1 className="text-2xl font-bold tracking-tight">{t(method ? "eventCollections.delivery.edit_heading" : "eventCollections.delivery.create_heading")}</h1>
      </header>
      <div className="flex flex-col gap-5">
        <ChurchField control={control} name="church_id" isLocked={Boolean(method)} help={t("eventCollections.delivery.church_help")} />
        <div className="flex flex-col gap-2">
          <span aria-hidden="true" className="font-semibold">{typeLabel}</span>
          <Controller control={control} name="type" render={({ field }) => (
            <FilterButtons
              label={typeLabel}
              options={DELIVERY_TYPES.map((value) => ({ value, label: t(`eventCollections.delivery.types.${value}`) }))}
              value={field.value}
              onChange={field.onChange}
            />
          )} />
        </div>
        <TextField control={control} name="name" label={t("eventCollections.form.name")} placeholder={t(`eventCollections.delivery.name_placeholder.${type}`)} />
        {type === "pickup"
          ? <TextField control={control} name="address" label={t("eventCollections.delivery.address")} placeholder={t("eventCollections.delivery.address_placeholder")} />
          : <MoneyField control={control} name="cost" isOptional label={t("eventCollections.delivery.cost")} help={t("eventCollections.delivery.cost_help")} className="sm:max-w-72" />}
        <TextField control={control} name="instructions" isOptional rows={3} label={t("eventCollections.delivery.instructions")} placeholder={t(`eventCollections.delivery.instructions_placeholder.${type}`)} />
        <SwitchField control={control} name="is_active" label={t("eventCollections.delivery.active")} help={t("eventCollections.delivery.active_help")} />
      </div>
      {method && <DeleteDelivery id={method.id} />}
      <FormBar label={t("eventCollections.delivery.save")} isSaving={isSubmitting} errorCount={Object.keys(errors).length} />
    </form>
  );
}
