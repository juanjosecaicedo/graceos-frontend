"use client";

import { Controller, type Control } from "react-hook-form";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import type { UserFormData } from "@/modules/users/validations";

interface Props {
  control: Control<UserFormData>;
  mode: "create" | "edit";
  isSystemUser?: boolean;
}

export function UserCheckboxFields({ control, mode, isSystemUser }: Props) {
  const { t } = useTranslation();

  return (
    <>
      {mode === "create" && (
        <Controller
          control={control}
          name="request_new_password"
          render={({ field, fieldState }) => (
            <Field orientation="horizontal" data-invalid={fieldState.invalid} className="hover:bg-accent/50 flex items-start gap-3 rounded-xl border border-border p-3.5 cursor-pointer has-aria-checked:border-primary has-aria-checked:bg-primary/5 transition-all">
              <Checkbox id={field.name} className="mt-0.5" checked={!!field.value} onCheckedChange={(c) => field.onChange(c === true)} aria-invalid={fieldState.invalid} />
              <FieldContent className="grid gap-1 font-normal">
                <FieldLabel htmlFor={field.name} className="text-xs font-semibold cursor-pointer">{t("users.form.request_new_password")}</FieldLabel>
                <FieldDescription className="text-muted-foreground text-xs">{t("users.form.request_new_password_desc")}</FieldDescription>
              </FieldContent>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      )}

      {isSystemUser && (
        <Controller
          control={control}
          name="is_system"
          render={({ field, fieldState }) => (
            <Field orientation="horizontal" data-invalid={fieldState.invalid} className="hover:bg-accent/50 flex items-start gap-3 rounded-xl border border-border p-3.5 cursor-pointer has-aria-checked:border-primary has-aria-checked:bg-primary/5 transition-all">
              <Checkbox id={field.name} className="mt-0.5" checked={field.value} onCheckedChange={field.onChange} aria-invalid={fieldState.invalid} />
              <FieldContent className="grid gap-1 font-normal">
                <FieldLabel htmlFor={field.name} className="text-xs font-semibold cursor-pointer">{t("users.form.global_user")}</FieldLabel>
                <FieldDescription className="text-muted-foreground text-xs">{t("users.form.global_user_desc")}</FieldDescription>
              </FieldContent>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      )}
    </>
  );
}

