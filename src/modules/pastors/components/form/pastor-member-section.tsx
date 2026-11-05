"use client";

import { Control, Controller } from "react-hook-form";
import { User } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import MemberComboboxField from "@/components/member-field";
import ChurchComboboxField from "@/components/church-field";
import { useTranslation } from "@/context/i18n-context";
import type { PastorFormData } from "@/modules/pastors/validations";

interface Props {
  control: Control<PastorFormData>;
  isEdit: boolean;
}

export function PastorMemberSection({ control, isEdit }: Props) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <User className="h-4 w-4" />
          {t("pastors.form.member_section")}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Controller
          control={control}
          name="member_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("pastors.form.member")} <span className="text-destructive">*</span>
              </FieldLabel>
              <MemberComboboxField
                id={field.name}
                type="openField"
                value={field.value || null}
                placeholder={t("pastors.form.select_member")}
                filterPastor
                disabled={isEdit}
                onChange={(v) => field.onChange(v ?? 0)}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="church_id"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("pastors.form.church")} <span className="text-destructive">*</span>
              </FieldLabel>
              <ChurchComboboxField
                id={field.name}
                type="openField"
                value={field.value || null}
                placeholder={t("pastors.form.select_church")}
                emptyMessage={t("pastors.columns.church")}
                className="w-full"
                onChange={(v) => field.onChange(v ?? 0)}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </CardContent>
    </Card>
  );
}

