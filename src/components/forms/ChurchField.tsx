import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import ChruchComboboxField from "@/components/Church";
import { useTranslation } from "@/context/i18n-context";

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
    placeholder,
    emptyMessage,
    inChurch = false,
    isPublic = false
  }: FieldProps<T> & { isPublic?: boolean }) {

  const { t } = useTranslation();
  const resolvedPlaceholder = placeholder ?? t("forms.church_field.placeholder")
  const resolvedEmptyMessage = emptyMessage ?? t("forms.church_field.empty_message")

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
            placeholder={resolvedPlaceholder}
            emptyMessage={resolvedEmptyMessage}
            inChurch={inChurch}
            isPublic={isPublic}
            onChange={(value) => form.setValue(name, value as any)}
          />
          <FormMessage />
        </FormItem>
      )}
    />
  )
}