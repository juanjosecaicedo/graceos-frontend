"use client";

import { Controller, UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Users } from "lucide-react";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { MembershipFormData } from "../validations";
import { useTranslation } from "@/context/i18n-context";

interface MembershipSettingsTabProps {
  form: UseFormReturn<MembershipFormData>;
  onSubmit: (data: MembershipFormData) => Promise<void>;
}

export function MembershipSettingsTab({
  form,
  onSubmit,
}: MembershipSettingsTabProps) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Users className="h-5 w-5" />
          <span>{t("settings.membership.title")}</span>
        </CardTitle>
        <CardDescription>
          {t("settings.membership.description")}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FieldGroup className="space-y-4">
            <Controller
              control={form.control}
              name="membership_auto_approve"
              render={({ field, fieldState }) => (
                <Field
                  orientation="horizontal"
                  data-invalid={fieldState.invalid}
                  className="flex items-center justify-between"
                >
                  <FieldContent className="space-y-0.5">
                    <FieldLabel htmlFor={field.name}>
                      {t("settings.membership.auto_approve_label")}
                    </FieldLabel>
                    <FieldDescription>
                      {t("settings.membership.auto_approve_description")}
                    </FieldDescription>
                  </FieldContent>
                  <Switch
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Separator />

            <Controller
              control={form.control}
              name="membership_require_baptism"
              render={({ field, fieldState }) => (
                <Field
                  orientation="horizontal"
                  data-invalid={fieldState.invalid}
                  className="flex items-center justify-between"
                >
                  <FieldContent className="space-y-0.5">
                    <FieldLabel htmlFor={field.name}>
                      {t("settings.membership.require_baptism_label")}
                    </FieldLabel>
                    <FieldDescription>
                      {t("settings.membership.require_baptism_description")}
                    </FieldDescription>
                  </FieldContent>
                  <Switch
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Separator />

            <Controller
              control={form.control}
              name="membership_min_age"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("settings.membership.min_age_label")}
                  </FieldLabel>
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

          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting
              ? t("common.save") + "..."
              : t("common.save")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
