// src/components/forms/ColorSelectField.tsx

import {Control} from "react-hook-form"
import {
  FormControl,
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
import {COLORS} from "@/lib/utils" // Asegúrate que la ruta a tus colores sea correcta

// Definimos las props que nuestro componente aceptará
interface ColorSelectFieldProps {
  control: Control<any> // El control del formulario de react-hook-form
  name: string // El nombre del campo en el formulario
  label: string // La etiqueta que se mostrará sobre el selector
  placeholder?: string // El texto a mostrar cuando no hay nada seleccionado
  onColorChange?: (color: string) => void // Callback opcional para efectos secundarios
}

export function ColorSelectField(
  {
    control,
    name,
    label,
    placeholder = "Seleccionar color",
    onColorChange,
  }: ColorSelectFieldProps) {
  return (
    <FormField
      control={control}
      name={name}
      render={({field}) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <Select
            value={field.value}
            onValueChange={(value) => {
              // 1. Actualiza el estado del formulario
              field.onChange(value)
              // 2. Llama a la función opcional si fue proporcionada
              onColorChange?.(value)
            }}
          >
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={placeholder}/>
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {COLORS.map((color) => (
                <SelectItem key={color.value} value={color.value}>
                  <div className="flex items-center space-x-2">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{backgroundColor: color.value}}
                    />
                    <span>{color.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <FormMessage/>
        </FormItem>
      )}
    />
  )
}