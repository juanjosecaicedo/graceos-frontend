"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import type { CreateEventCollectionPaymentInput } from "../validations";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import type { MemberResource } from "@/modules/members/types/members";

interface Props {
  form: UseFormReturn<CreateEventCollectionPaymentInput>;
  formId: string;
  members: MemberResource[];
  isLoadingMembers: boolean;
}

export function PaymentPersonFields({ form, formId, members, isLoadingMembers }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={form.control}
        name="member_id"
        render={({ field, fieldState }) => {
          const inputId = `${formId}-${field.name}`;
          const errorId = `${inputId}-error`;
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={inputId}>{t("eventCollections.payments.member")}</FieldLabel>
              <Select
                onValueChange={(val) => field.onChange(val === "none" ? undefined : parseInt(val))}
                value={field.value?.toString() ?? "none"}
                disabled={isLoadingMembers}
              >
                <SelectTrigger id={inputId} aria-invalid={fieldState.invalid} aria-describedby={fieldState.invalid ? errorId : undefined}>
                  <SelectValue placeholder={t("eventCollections.payments.select_member")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t("eventCollections.payments.none_member")}</SelectItem>
                  {members.map((m) => (
                    <SelectItem key={m.id} value={m.id.toString()}>
                      {m.attributes.first_name} {m.attributes.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
            </Field>
          );
        }}
      />

      <Controller
        control={form.control}
        name="person_name"
        render={({ field, fieldState }) => {
          const inputId = `${formId}-${field.name}`;
          const errorId = `${inputId}-error`;
          return (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={inputId}>{t("eventCollections.payments.person_name")}</FieldLabel>
              <Input
                id={inputId}
                aria-invalid={fieldState.invalid}
                aria-describedby={fieldState.invalid ? errorId : undefined}
                placeholder={t("eventCollections.payments.person_name_placeholder")}
                {...field}
              />
              {fieldState.invalid && <FieldError id={errorId} errors={[fieldState.error]} />}
            </Field>
          );
        }}
      />
    </>
  );
}
