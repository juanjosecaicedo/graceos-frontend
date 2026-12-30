"use client";

import { useEffect, useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { useUpdateMemberProfile } from "../../../hooks/useUpdateMemberProfile";
import { getEmergencyContactSchema, type EmergencyContactFormData } from "../../../validations/memberProfileValidation";

export function EmergencyForm({ memberId, contact, onClose }: {
  memberId: string;
  contact: EmergencyContactFormData;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const schema = useMemo(() => getEmergencyContactSchema(t), [t]);
  const { mutate, isPending } = useUpdateMemberProfile(memberId, "members.profile.emergency.success");
  const { register, handleSubmit, setFocus, formState: { errors } } = useForm<EmergencyContactFormData>({
    resolver: zodResolver(schema),
    defaultValues: contact,
  });

  // It can be opened from the notice at the top, far from here on a phone.
  useEffect(() => setFocus("name"), [setFocus]);

  const fields = [
    { name: "name", type: "text", autoComplete: "off" },
    { name: "phone", type: "tel", autoComplete: "off" },
    { name: "relationship", type: "text", autoComplete: "off" },
  ] as const;

  return (
    <form noValidate onSubmit={handleSubmit((values) => mutate({ emergency_contact: values }, { onSuccess: onClose }))}>
      <FieldGroup className="gap-4">
        {fields.map(({ name, type, autoComplete }) => (
          <Field key={name} data-invalid={Boolean(errors[name])}>
            <FieldLabel htmlFor={`emergency-${name}`}>{t(`members.form_fields.additional.emergency_${name}`)}</FieldLabel>
            <Input
              id={`emergency-${name}`}
              type={type}
              autoComplete={autoComplete}
              className="h-11 sm:h-9"
              placeholder={t(`members.form_fields.additional.emergency_${name}_placeholder`)}
              aria-invalid={Boolean(errors[name])}
              {...register(name)}
            />
            <FieldError errors={[errors[name]]} />
          </Field>
        ))}
        <div className="flex gap-2">
          <Button type="submit" className="h-11 flex-1 sm:h-9" disabled={isPending}>{t("members.profile.emergency.save")}</Button>
          <Button type="button" variant="ghost" className="h-11 sm:h-9" onClick={onClose}>{t("common.cancel")}</Button>
        </div>
      </FieldGroup>
    </form>
  );
}
