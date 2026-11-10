"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import type { CreateEventCollectionPaymentInput } from "../validations";
import { PAYMENT_METHODS, PAYMENT_STATUSES } from "../types";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { getPaymentMethodLabel, getPaymentStatusLabel } from "./paymentHelpers";

interface Props {
  form: UseFormReturn<CreateEventCollectionPaymentInput>;
  formId: string;
}

export function PaymentDetailsFields({ form, formId }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <Controller
          control={form.control}
          name="amount"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${formId}-${field.name}`}>{t("eventCollections.payments.amount")}</FieldLabel>
              <Input id={`${formId}-${field.name}`} type="number" min={0} step="0.01" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="payment_date"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${formId}-${field.name}`}>{t("eventCollections.payments.payment_date")}</FieldLabel>
              <Input id={`${formId}-${field.name}`} type="date" {...field} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Controller
          control={form.control}
          name="payment_method"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${formId}-${field.name}`}>{t("eventCollections.payments.payment_method")}</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id={`${formId}-${field.name}`}><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PAYMENT_METHODS.map((m) => <SelectItem key={m} value={m}>{getPaymentMethodLabel(m, t)}</SelectItem>)}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="status"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={`${formId}-${field.name}`}>{t("eventCollections.payments.status")}</FieldLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger id={`${formId}-${field.name}`}><SelectValue /></SelectTrigger>
                <SelectContent>
                  {PAYMENT_STATUSES.map((s) => <SelectItem key={s} value={s}>{getPaymentStatusLabel(s, t)}</SelectItem>)}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <Controller
        control={form.control}
        name="notes"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${formId}-${field.name}`}>{t("eventCollections.payments.notes")}</FieldLabel>
            <Textarea id={`${formId}-${field.name}`} placeholder={t("eventCollections.payments.notes_placeholder")} rows={2} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}
