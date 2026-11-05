"use client";

import { Control, Controller } from "react-hook-form";
import { Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useTranslation } from "@/context/i18n-context";
import type { PastorFormData } from "@/modules/pastors/validations";

interface Props {
  control: Control<PastorFormData>;
  onGenerateCredential: () => void;
}

export function PastorCredentialFields({
  control,
  onGenerateCredential,
}: Props) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={control}
        name="credential_number"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("pastors.form.credential_number")}
            </FieldLabel>
            <InputGroup className="pl-1">
              <InputGroupInput
                {...field}
                id={field.name}
                value={field.value ?? ""}
                aria-invalid={fieldState.invalid}
                placeholder={t("pastors.form.credential_number_placeholder")}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="button"
                  aria-label={t("common.generate")}
                  size="icon-xs"
                  title={t("common.generate")}
                  onClick={onGenerateCredential}
                >
                  <Sparkles />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Controller
        control={control}
        name="credential_expiry_date"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>
              {t("pastors.form.credential_expiry")}
            </FieldLabel>
            <Input
              {...field}
              id={field.name}
              type="date"
              value={field.value ?? ""}
              aria-invalid={fieldState.invalid}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}

