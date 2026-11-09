"use client";

import { useState } from "react";
import { Controller, type Control } from "react-hook-form";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import type { UserFormData } from "@/modules/users/validations";

interface Props {
  control: Control<UserFormData>;
}

export function UserCreatePasswordFields({ control }: Props) {
  const { t } = useTranslation();
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmVisible, setIsConfirmVisible] = useState(false);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <Controller
        control={control}
        name="password"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("users.form.password")}</FieldLabel>
            <div className="relative">
              <Input
                id={field.name}
                autoComplete="new-password"
                type={isPasswordVisible ? "text" : "password"}
                placeholder={t("users.form.password")}
                aria-invalid={fieldState.invalid}
                className="pe-9"
                {...field}
              />
              <Button
                variant="ghost"
                size="icon"
                type="button"
                onClick={() => setIsPasswordVisible((p) => !p)}
                className="text-muted-foreground absolute inset-y-0 inset-e-0 hover:bg-transparent"
              >
                {isPasswordVisible ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
              </Button>
            </div>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="password_confirmation"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("users.password_dialog.confirm_password") || "Confirmar contraseña"}</FieldLabel>
            <div className="relative">
              <Input
                id={field.name}
                autoComplete="new-password"
                type={isConfirmVisible ? "text" : "password"}
                placeholder={t("users.password_dialog.confirm_password") || "Confirmar contraseña"}
                aria-invalid={fieldState.invalid}
                className="pe-9"
                {...field}
              />
              <Button
                variant="ghost"
                size="icon"
                type="button"
                onClick={() => setIsConfirmVisible((p) => !p)}
                className="text-muted-foreground absolute inset-y-0 inset-e-0 hover:bg-transparent"
              >
                {isConfirmVisible ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
              </Button>
            </div>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </div>
  );
}

