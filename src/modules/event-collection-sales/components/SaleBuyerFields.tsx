"use client";

import { Controller, type UseFormReturn } from "react-hook-form";
import type { CreateEventCollectionSaleInput } from "../validations";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import type { MemberResource } from "@/modules/members/types/members";

interface Props {
  form: UseFormReturn<CreateEventCollectionSaleInput>;
  formId: string;
  members: MemberResource[];
  isLoadingMembers: boolean;
}

export function SaleBuyerFields({ form, formId, members, isLoadingMembers }: Props) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={form.control}
        name="member_id"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${formId}-${field.name}`}>{t("eventCollections.sales.buyer_member")}</FieldLabel>
            <Select
              onValueChange={(val) => field.onChange(val === "none" ? undefined : parseInt(val))}
              value={field.value?.toString() ?? "none"}
              disabled={isLoadingMembers}
            >
              <SelectTrigger id={`${formId}-${field.name}`}><SelectValue placeholder={t("eventCollections.sales.select_member")} /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">{t("eventCollections.sales.none_member")}</SelectItem>
                {members.map((m) => (
                  <SelectItem key={m.id} value={m.id.toString()}>{m.attributes.first_name} {m.attributes.last_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={form.control}
        name="person_name"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${formId}-${field.name}`}>{t("eventCollections.sales.person_name")}</FieldLabel>
            <Input id={`${formId}-${field.name}`} placeholder={t("eventCollections.sales.person_name_placeholder")} {...field} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}
