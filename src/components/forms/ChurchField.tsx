import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import ChruchComboboxField from "@/components/Church";

interface FieldProps<T extends FieldValues> {
  form: UseFormReturn<T>;
  name: Path<T>;
  label: string;
  placeholder?: string
  emptyMessage?: string;
  filters?: Record<string, any>
  inChurch?: boolean
}

export interface Church {
  id: number
  name: string
  email: string
  color: string
}

export default function ChurchField<T extends FieldValues>(
  {
    form,
    name,
    label,
    filters = {},
    placeholder = "Seleccione un Iglesia",
    emptyMessage = "No hay iglesias",
    inChurch = false,
    isPublic = false
  }: FieldProps<T> & { isPublic?: boolean }) {

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className="flex flex-col justify-between">
          <FormLabel>{label}</FormLabel>
          <ChruchComboboxField
            type="formField"
            field={field}
            placeholder={placeholder}
            emptyMessage={emptyMessage}
            inChurch={inChurch}
            name={name}
            isPublic={isPublic}
            onChange={(value) => form.setValue(name, value as any)}
          />
          <FormMessage />
        </FormItem>
      )}
    />
  )
}