import { Control, FieldValues, Path } from "react-hook-form"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { COLORS } from "@/lib/utils"

interface ColorSelectFieldProps<T extends FieldValues = FieldValues> {
  control: Control<T, any, any>
  name: Path<T>
  label: string
  onColorChange?: (color: string) => void
}

export function ColorSelectField<T extends FieldValues = FieldValues>({
  control,
  name,
  label,
  onColorChange,
}: ColorSelectFieldProps<T>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <div className="flex flex-wrap gap-2 pt-1">
              {COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  title={c.label}
                  className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${field.value === c.value ? 'border-foreground scale-110' : 'border-transparent'}`}
                  style={{ backgroundColor: c.value }}
                  onClick={() => {
                    field.onChange(c.value)
                    onColorChange?.(c.value)
                  }}
                />
              ))}
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
