"use client";

import { Control, Controller } from "react-hook-form";
import { CreateEventCollectionInput } from "../../validations/eventCollectionValidation";
import { Field, FieldContent, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

interface Props {
  control: Control<CreateEventCollectionInput>;
  formId: string;
  t: (key: string) => string;
}

export function EventCollectionAmountAndStatusFields({ control, formId, t }: Props) {
  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <Controller
          control={control}
          name="total_amount"
          render={({ field, fieldState }) => {
            const inputId = `${formId}-${field.name}`;
            const errorId = `${inputId}-error`;
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={inputId}>{t("eventCollections.form.total_amount")}</FieldLabel>
                <Input
                  id={inputId}
                  aria-invalid={fieldState.invalid}
                  aria-describedby={fieldState.invalid ? errorId : undefined}
                  type="number"
                  min={0}
                  step="0.01"
                  {...field}
                />
                {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
              </Field>
            );
          }}
        />
        <Controller
          control={control}
          name="allow_installments"
          render={({ field, fieldState }) => {
            const inputId = `${formId}-${field.name}`;
            const errorId = `${inputId}-error`;
            return (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={inputId}>{t("eventCollections.form.allow_installments")}</FieldLabel>
                <Input
                  id={inputId}
                  aria-invalid={fieldState.invalid}
                  aria-describedby={fieldState.invalid ? errorId : undefined}
                  type="number"
                  min={1}
                  step={1}
                  {...field}
                />
                {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
              </Field>
            );
          }}
        />
      </div>

      <Controller
        control={control}
        name="is_active"
        render={({ field, fieldState }) => {
          const inputId = `${formId}-${field.name}`;
          const errorId = `${inputId}-error`;
          return (
            <Field
              orientation="horizontal"
              data-invalid={fieldState.invalid}
              className="flex flex-row items-center justify-between rounded-lg border p-3"
            >
              <FieldContent>
                <FieldLabel htmlFor={inputId}>{t("eventCollections.list.active")}</FieldLabel>
              </FieldContent>
              <Switch
                id={inputId}
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? errorId : undefined}
                checked={field.value}
                onCheckedChange={field.onChange}
              />
              {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
            </Field>
          );
        }}
      />
    </>
  );
}
