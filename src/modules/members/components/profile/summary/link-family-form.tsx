"use client";

import { useEffect, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
import MemberComboboxField from "@/components/member-field";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { useLinkMemberFamily } from "../../../hooks/useLinkMemberFamily";
import type { MemberAttributes } from "../../../types/members";
import { getLinkFamilySchema, LINK_RELATIONSHIPS, type LinkFamilyFormData } from "../../../validations/memberProfileValidation";

export function LinkFamilyForm({ memberId, attrs, onClose }: { memberId: string; attrs: MemberAttributes; onClose: () => void }) {
  const { t } = useTranslation();
  const schema = useMemo(() => getLinkFamilySchema(t), [t]);
  const { mutate, isPending } = useLinkMemberFamily(memberId);
  const { control, handleSubmit } = useForm<LinkFamilyFormData>({ resolver: zodResolver(schema) });

  // It can be opened from the notice at the top, far from here on a phone.
  useEffect(() => document.getElementById("family-relative")?.focus(), []);

  return (
    <form noValidate onSubmit={handleSubmit((values) => mutate(values, { onSuccess: onClose }))}>
      <FieldGroup className="gap-4">
        <Controller control={control} name="relative_member_id" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="family-relative">{t("members.profile.family.relative")}</FieldLabel>
            <MemberComboboxField
              id="family-relative"
              type="formField"
              field={field}
              filterChurchId={attrs.church_id ?? undefined}
              placeholder={t("members.profile.family.relative_placeholder")}
              aria-invalid={fieldState.invalid}
              className="h-11 sm:h-9"
            />
            <FieldDescription>{t("members.profile.family.relative_hint")}</FieldDescription>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )} />
        <Controller control={control} name="relationship" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="family-relationship">{t("members.profile.family.relationship", { name: attrs.first_name })}</FieldLabel>
            <Select value={field.value ?? ""} onValueChange={field.onChange}>
              <SelectTrigger id="family-relationship" aria-invalid={fieldState.invalid} className="h-11! w-full sm:h-9!">
                <SelectValue placeholder={t("members.profile.family.relationship_placeholder")} />
              </SelectTrigger>
              <SelectContent>
                {LINK_RELATIONSHIPS.map((item) => (
                  <SelectItem key={item} value={item}>{t(`members.family.relationships.${item}`)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <FieldError errors={[fieldState.error]} />
          </Field>
        )} />
        <div className="flex gap-2">
          <Button type="submit" className="h-11 flex-1 sm:h-9" disabled={isPending}>{t("members.profile.family.link")}</Button>
          <Button type="button" variant="ghost" className="h-11 sm:h-9" onClick={onClose}>{t("common.cancel")}</Button>
        </div>
      </FieldGroup>
    </form>
  );
}
