"use client";

import { Control, Controller } from "react-hook-form";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { CommunicationTemplateFormData } from "@/modules/communication-templates/validations";

export interface TemplateSelectOption {
  value: string;
  label: string;
}

type StringFieldName = "type" | "key" | "entity_type" | "locale";

interface TemplateSelectFieldProps {
  control: Control<CommunicationTemplateFormData>;
  name: StringFieldName;
  label: string;
  placeholder: string;
  description?: string;
  options: TemplateSelectOption[];
}

export function TemplateSelectField({
  control,
  name,
  label,
  placeholder,
  description,
  options,
}: TemplateSelectFieldProps) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={field.name} className="text-xs font-semibold">
            {label}
          </FieldLabel>
          <Select onValueChange={field.onChange} value={field.value ?? ""}>
            <SelectTrigger
              id={field.name}
              aria-invalid={fieldState.invalid}
              className="text-xs w-full"
            >
              <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
              {options.map((opt) => (
                <SelectItem
                  key={opt.value}
                  value={opt.value}
                  className="text-xs"
                >
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {description && (
            <FieldDescription className="text-[11px]">
              {description}
            </FieldDescription>
          )}
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

