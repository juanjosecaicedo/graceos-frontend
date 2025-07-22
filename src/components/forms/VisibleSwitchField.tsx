// src/components/forms/ColorSelectField.tsx

import {Control} from "react-hook-form"
import {
  FormControl, FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {COLORS} from "@/lib/utils"
import {Switch} from "@/components/ui/switch";

// Definimos las props que nuestro componente aceptará
interface VisibleSwitchFieldProps {
  control: Control<any> // El control del formulario de react-hook-form
  name: string // El nombre del campo en el formulario
  label: string // La etiqueta que se mostrará sobre el selector
  description?: string
  onSwitchChange?: (checked: boolean) => void
}

export function VisibleSwitchField(
  {
    control,
    name,
    label,
    description = "Al activar esta opción, el elemento será visible en la interfaz de usuario.",
    onSwitchChange,
  }: VisibleSwitchFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({field}) => (
        <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
          <div className="space-y-0.5">
            <FormLabel>{label}</FormLabel>
            <FormDescription>{description}</FormDescription>
          </div>
          <FormControl>
            <Switch
              checked={field.value}
              onCheckedChange={checked => {
                field.onChange(checked)
                onSwitchChange?.(checked)
              }}
            />
          </FormControl>
          <FormMessage/>
        </FormItem>
      )}
    />
  )
}