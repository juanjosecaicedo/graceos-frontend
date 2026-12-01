"use client";

import { Control, Controller, FieldValues, Path } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { COLORS } from "@/lib/utils";

interface ColorSelectFieldProps<T extends FieldValues = FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  onColorChange?: (color: string) => void;
  className?: string;
}

export function ColorSelectField<T extends FieldValues = FieldValues>({
  control,
  name,
  label,
  onColorChange,
  className,
}: ColorSelectFieldProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className={className}>
          {label && <FieldLabel>{label}</FieldLabel>}
          <div className="flex flex-wrap gap-2 pt-1">
            {COLORS.map((c) => (
              <button
                key={c.value}
                type="button"
                title={c.label}
                className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${field.value === c.value ? "border-foreground scale-110" : "border-transparent"}`}
                style={{ backgroundColor: c.value }}
                onClick={() => {
                  field.onChange(c.value);
                  onColorChange?.(c.value);
                }}
              />
            ))}
          </div>
          {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}

export default ColorSelectField;
