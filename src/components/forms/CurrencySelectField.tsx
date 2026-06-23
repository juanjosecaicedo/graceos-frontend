import { Control, FieldValues, Path } from "react-hook-form"
import {
  FormControl,
  FormDescription,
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
import { useTranslation } from "@/context/i18n-context"

export const CURRENCIES = [
  { code: "COP", name: "Peso colombiano", flag: "🇨🇴" },
  { code: "USD", name: "Dólar estadounidense", flag: "🇺🇸" },
  { code: "EUR", name: "Euro", flag: "🇪🇺" },
  { code: "MXN", name: "Peso mexicano", flag: "🇲🇽" },
  { code: "ARS", name: "Peso argentino", flag: "🇦🇷" },
  { code: "BRL", name: "Real brasileño", flag: "🇧🇷" },
  { code: "CLP", name: "Peso chileno", flag: "🇨🇱" },
  { code: "PEN", name: "Sol peruano", flag: "🇵🇪" },
  { code: "BOB", name: "Boliviano", flag: "🇧🇴" },
  { code: "PYG", name: "Guaraní paraguayo", flag: "🇵🇾" },
  { code: "UYU", name: "Peso uruguayo", flag: "🇺🇾" },
  { code: "VES", name: "Bolívar venezolano", flag: "🇻🇪" },
  { code: "GTQ", name: "Quetzal guatemalteco", flag: "🇬🇹" },
  { code: "HNL", name: "Lempira hondureño", flag: "🇭🇳" },
  { code: "NIO", name: "Córdoba nicaragüense", flag: "🇳🇮" },
  { code: "CRC", name: "Colón costarricense", flag: "🇨🇷" },
  { code: "DOP", name: "Peso dominicano", flag: "🇩🇴" },
  { code: "GBP", name: "Libra esterlina", flag: "🇬🇧" },
  { code: "CAD", name: "Dólar canadiense", flag: "🇨🇦" },
] as const

interface CurrencySelectFieldProps<T extends FieldValues = FieldValues> {
  control: Control<T, any, any>
  name: Path<T>
  label?: string
  description?: string
  placeholder?: string
}

export function CurrencySelectField<T extends FieldValues = FieldValues>({
  control,
  name,
  label,
  description,
  placeholder,
}: CurrencySelectFieldProps<T>) {

  const { t } = useTranslation();

  const resolvedLabel = label ?? t("forms.currency_select.label")
  const resolvedPlaceholder = placeholder ?? t("forms.currency_select.placeholder")

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {resolvedLabel && <FormLabel>{resolvedLabel}</FormLabel>}
          <Select onValueChange={field.onChange} value={field.value || ""}>
            <FormControl>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={resolvedPlaceholder} />
              </SelectTrigger>
            </FormControl>
            <SelectContent>
              {CURRENCIES.map((currency) => (
                <SelectItem key={currency.code} value={currency.code}>
                  <span className="mr-2">{currency.flag}</span>
                  <span className="font-medium">{currency.code}</span>
                  <span className="text-muted-foreground"> — {currency.name}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {description && <FormDescription>{description}</FormDescription>}
          <FormMessage />
        </FormItem>
      )}
    />
  )
}
