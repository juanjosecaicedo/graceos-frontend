"use client";

import { Controller, Control } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { MembershipFormData } from "../../validations";
import { useTranslation } from "@/context/i18n-context";

interface MembershipSettingsFieldsProps {
  control: Control<MembershipFormData>;
}

export function MembershipSettingsFields({ control }: MembershipSettingsFieldsProps) {
  const { t } = useTranslation();

  return (
    <FieldGroup className="space-y-4">
      <Controller
        control={control}
        name="membership_auto_approve"
        render={({ field, fieldState }) => (
          <Field
            orientation="horizontal"
            data-invalid={fieldState.invalid}
            className="flex items-center justify-between"
          >
            <FieldContent className="space-y-0.5">
              <FieldLabel htmlFor={field.name}>{t("settings.membership.auto_approve_label")}</FieldLabel>
              <FieldDescription>{t("settings.membership.auto_approve_description")}</FieldDescription>
            </FieldContent>
            <Switch id={field.name} aria-invalid={fieldState.invalid} checked={field.value} onCheckedChange={field.onChange} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Separator />

      <Controller
        control={control}
        name="membership_require_baptism"
        render={({ field, fieldState }) => (
          <Field
            orientation="horizontal"
            data-invalid={fieldState.invalid}
            className="flex items-center justify-between"
          >
            <FieldContent className="space-y-0.5">
              <FieldLabel htmlFor={field.name}>{t("settings.membership.require_baptism_label")}</FieldLabel>
              <FieldDescription>{t("settings.membership.require_baptism_description")}</FieldDescription>
            </FieldContent>
            <Switch id={field.name} aria-invalid={fieldState.invalid} checked={field.value} onCheckedChange={field.onChange} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Separator />

      <Controller
        control={control}
        name="membership_min_age"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("settings.membership.min_age_label")}</FieldLabel>
            <Input
              id={field.name}
              aria-invalid={fieldState.invalid}
              type="number"
              min="0"
              max="100"
              {...field}
              onChange={(e) => field.onChange(Number(e.target.value))}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </FieldGroup>
  );
}
