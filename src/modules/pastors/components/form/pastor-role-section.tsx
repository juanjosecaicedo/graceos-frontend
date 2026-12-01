"use client";

import { Control, Controller } from "react-hook-form";
import { BookOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import {
  PASTORAL_ROLE_LABELS,
  PASTORAL_ROLES,
  PASTOR_STATUS_LABELS,
  PASTOR_STATUSES,
} from "@/modules/pastors/types";
import type { PastorFormData } from "@/modules/pastors/validations";

interface Props {
  control: Control<PastorFormData>;
}

export function PastorRoleSection({ control }: Props) {
  const { t } = useTranslation();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <BookOpen className="h-4 w-4" />
          {t("pastors.form.role_section")}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Controller
          control={control}
          name="pastoral_role"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("pastors.form.pastoral_role")}{" "}
                <span className="text-destructive">*</span>
              </FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PASTORAL_ROLES.map((role) => (
                    <SelectItem key={role} value={role}>
                      {t(`pastors.roles.${role}`) || PASTORAL_ROLE_LABELS[role]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={control}
          name="status"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t("pastors.form.status_label")}</FieldLabel>
              <Select value={field.value ?? "active"} onValueChange={field.onChange}>
                <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PASTOR_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {t(`pastors.statuses.${status}`) || PASTOR_STATUS_LABELS[status]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </CardContent>
    </Card>
  );
}

