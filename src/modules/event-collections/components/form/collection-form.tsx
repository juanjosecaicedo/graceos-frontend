"use client";

import { useId } from "react";
import { Controller } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { BackLink } from "@/modules/sermons/components/back-link";
import { TextField } from "@/modules/sermons/components/form/text-field";
import { useCollectionForm } from "../../hooks/useCollectionForm";
import type { CollectionResource } from "../../types";
import { AppSales } from "./app-sales";
import { EventPicker } from "./event-picker";
import { FormBar } from "./form-bar";
import { MoneyField } from "./money-field";

export function CollectionForm({ collection }: { collection?: CollectionResource }) {
  const { t, locale } = useTranslation();
  const eventId = useId();
  const { form: { control, setValue, formState: { errors, isSubmitting } }, submit } = useCollectionForm(collection);
  const list = `/${locale}/event-collections`;

  return (
    <form noValidate onSubmit={submit} className="mx-auto flex min-h-[calc(100dvh-6rem)] w-full max-w-2xl flex-col gap-6 text-sm">
      <header className="flex flex-col gap-3">
        <BackLink href={collection ? `${list}/${collection.id}` : list} label={collection?.attributes.name ?? t("eventCollections.title")} />
        <h1 className="text-2xl font-bold tracking-tight">{t(collection ? "eventCollections.form.edit_heading" : "eventCollections.form.create_heading")}</h1>
      </header>
      <div className="flex flex-col gap-5">
        <Controller control={control} name="event_id" render={({ field, fieldState: { invalid, error } }) => (
          <Field data-invalid={invalid} className="gap-2">
            <FieldLabel htmlFor={eventId} className="font-semibold">{t("eventCollections.form.event")}</FieldLabel>
            <EventPicker id={eventId} ref={field.ref} aria-invalid={invalid} value={field.value} onChange={(id) => {
              field.onChange(id);
              // Otro evento puede ser de otra iglesia, con otras entregas.
              setValue("delivery_method_ids", []);
            }} />
            {invalid && <FieldError errors={[error]} />}
          </Field>
        )} />
        <TextField control={control} name="name" label={t("eventCollections.form.name")} placeholder={t("eventCollections.form.name_placeholder")} />
        <MoneyField control={control} name="total_amount" isOptional label={t("eventCollections.form.goal")} help={t("eventCollections.form.goal_help")} className="sm:max-w-72" />
        <TextField control={control} name="description" isOptional rows={3} label={t("eventCollections.form.description")} />
        <AppSales control={control} />
      </div>
      <FormBar
        label={t(collection ? "eventCollections.form.save" : "eventCollections.form.create")}
        isSaving={isSubmitting}
        errorCount={Object.keys(errors).length}
      >
        {!collection && t("eventCollections.form.next_step")}
      </FormBar>
    </form>
  );
}
