import { Control, Controller, Path } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { CommercialUserFormData } from "../validations/commercial-users";
import { TFunction } from "@/context/i18n-context";

interface StepContactProps {
  control: Control<CommercialUserFormData>;
  t: TFunction;
}

const FIELDS: { name: Path<CommercialUserFormData>; labelKey: string; phKey: string; type?: string }[] = [
  { name: "address", labelKey: "address_label", phKey: "address_placeholder" },
  { name: "city", labelKey: "city_label", phKey: "city_placeholder" },
  { name: "state", labelKey: "state_label", phKey: "state_placeholder" },
  { name: "country", labelKey: "country_label", phKey: "country_placeholder" },
  { name: "zip_code", labelKey: "zip_code_label", phKey: "zip_code_placeholder" },
  { name: "phone", labelKey: "phone_label", phKey: "phone_placeholder" },
  { name: "phone2", labelKey: "phone2_label", phKey: "phone2_placeholder" },
  { name: "email", labelKey: "email_label", phKey: "email_placeholder", type: "email" },
];

export function CommercialUserStepContact({ control, t }: StepContactProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
      {FIELDS.map(({ name, labelKey, phKey, type }) => (
        <Controller
          key={name}
          name={name}
          control={control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>{t(`commercial_users.form.${labelKey}`)}</FieldLabel>
              <Input
                id={field.name}
                type={type ?? "text"}
                placeholder={t(`commercial_users.form.${phKey}`)}
                value={typeof field.value === "string" ? field.value : ""}
                onChange={field.onChange}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      ))}
    </div>
  );
}
