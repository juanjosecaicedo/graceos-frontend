import { Control, Controller, Path } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CommercialUserFormData } from "../validations/commercial-users";
import { TFunction } from "@/context/i18n-context";

interface Props {
  name: Path<CommercialUserFormData>;
  labelKey: string;
  options: readonly string[];
  control: Control<CommercialUserFormData>;
  t: TFunction;
}

export function CommercialUserSelectField({ name, labelKey, options, control, t }: Props) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name}>{t(`commercial_users.form.${labelKey}`)}</FieldLabel>
          <Select value={typeof field.value === "string" ? field.value : ""} onValueChange={field.onChange}>
            <SelectTrigger id={field.name} className="w-full">
              <SelectValue placeholder={t("common.select")} />
            </SelectTrigger>
            <SelectContent>
              {options.map((opt) => (
                <SelectItem key={opt} value={opt}>
                  {opt}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

