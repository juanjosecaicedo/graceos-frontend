"use client";

import { Control, Controller } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { KidRoomFormValues } from "../../validations/room";

interface Props {
  control: Control<KidRoomFormValues>;
  name: "capacity" | "kids_per_teacher";
  label: string;
}

/** Optional positive number; empty means "no limit". */
export function RoomNumberField({ control, name, label }: Props) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldLabel htmlFor={name}>{label}</FieldLabel>
          <Input
            id={name} type="number" min={1} value={field.value ?? ""} aria-invalid={fieldState.invalid}
            onChange={(e) => field.onChange(e.target.value === "" ? null : Number(e.target.value))}
          />
          {fieldState.error && <FieldError errors={[fieldState.error]} />}
        </Field>
      )}
    />
  );
}
