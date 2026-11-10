"use client";

import { Control, Controller } from "react-hook-form";
import { CreateEventCollectionItemInput } from "../../validations";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { TFunction } from "@/context/i18n-context";

interface ItemFormFieldsProps {
  control: Control<CreateEventCollectionItemInput>;
  formId: string;
  t: TFunction;
}

export function ItemFormFields({ control, formId, t }: ItemFormFieldsProps) {
  return (
    <>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => {
          const inputId = `${formId}-${field.name}`;
          const errorId = `${inputId}-error`;
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={inputId}>{t("eventCollections.items.name")}</FieldLabel>
              <Input id={inputId} aria-invalid={fieldState.invalid} aria-describedby={fieldState.invalid ? errorId : undefined} placeholder={t("eventCollections.items.name_placeholder")} {...field} />
              {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
            </Field>
          );
        }}
      />

      <Controller
        control={control}
        name="description"
        render={({ field, fieldState }) => {
          const inputId = `${formId}-${field.name}`;
          const errorId = `${inputId}-error`;
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={inputId}>{t("eventCollections.items.description")}</FieldLabel>
              <Textarea id={inputId} aria-invalid={fieldState.invalid} aria-describedby={fieldState.invalid ? errorId : undefined} placeholder={t("eventCollections.items.description_placeholder")} rows={3} {...field} />
              {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
            </Field>
          );
        }}
      />

      <div className="grid grid-cols-2 gap-4">
        <Controller
          control={control}
          name="price"
          render={({ field, fieldState }) => {
            const inputId = `${formId}-${field.name}`;
            const errorId = `${inputId}-error`;
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={inputId}>{t("eventCollections.items.price")}</FieldLabel>
                <Input id={inputId} aria-invalid={fieldState.invalid} aria-describedby={fieldState.invalid ? errorId : undefined} type="number" min={0} step="0.01" {...field} />
                {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
              </Field>
            );
          }}
        />

        <Controller
          control={control}
          name="stock"
          render={({ field, fieldState }) => {
            const inputId = `${formId}-${field.name}`;
            const errorId = `${inputId}-error`;
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={inputId}>{t("eventCollections.items.stock")}</FieldLabel>
                <Input id={inputId} aria-invalid={fieldState.invalid} aria-describedby={fieldState.invalid ? errorId : undefined} type="number" min={0} step={1} {...field} />
                {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
              </Field>
            );
          }}
        />
      </div>
    </>
  );
}
