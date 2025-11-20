import type { FieldValues, Path, UseFormReturn } from "react-hook-form";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";

interface PriceFieldProps<T extends FieldValues> {
    form: UseFormReturn<T>;
    name: Path<T>;
    label: string;
    placeholder?: string;
    disabled?: boolean;
    locale?: string;
    currency?: string;
}

/**
 * PriceField - Componente reutilizable para inputs de precio
 * 
 * Características:
 * - Muestra formato de moneda mientras el usuario escribe
 * - Almacena el valor como número internamente
 * - Soporta decimales
 * - Validación automática de números
 * 
 * @example
 * <PriceField
 *   form={form}
 *   name="amount"
 *   label="Monto"
 *   placeholder="0.00"
 * />
 */
export default function PriceField<T extends FieldValues>({
    form,
    name,
    label,
    placeholder = "0.00",
    disabled = false,
    locale = "es-CO",
    currency = "COP"
}: PriceFieldProps<T>) {
    const [displayValue, setDisplayValue] = useState<string>("");

    // Función para formatear el número a moneda
    const formatCurrency = (value: number): string => {
        if (isNaN(value)) return "";

        return new Intl.NumberFormat(locale, {
            style: "decimal",
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        }).format(value);
    };

    // Función para limpiar el formato y obtener el número
    const parseValue = (value: string): number => {
        // Remover todo excepto números, puntos y comas
        const cleaned = value.replace(/[^\d.,]/g, "");

        // Reemplazar coma por punto para el parsing
        const normalized = cleaned.replace(/\./g, "").replace(",", ".");

        const parsed = parseFloat(normalized);
        return isNaN(parsed) ? 0 : parsed;
    };

    // Sincronizar el valor del formulario con el display
    useEffect(() => {
        const currentValue = form.getValues(name);
        if (currentValue !== undefined && currentValue !== null && currentValue !== "") {
            const numValue = typeof currentValue === "string" ? parseFloat(currentValue) : currentValue;
            if (!isNaN(numValue)) {
                setDisplayValue(formatCurrency(numValue));
            }
        }
    }, [form.watch(name)]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value;

        // Permitir campo vacío
        if (inputValue === "") {
            setDisplayValue("");
            form.setValue(name, "" as any);
            return;
        }

        // Parsear el valor
        const numericValue = parseValue(inputValue);

        // Actualizar el valor del formulario (como número)
        form.setValue(name, numericValue as any);

        // Actualizar el display con formato
        setDisplayValue(formatCurrency(numericValue));
    };

    const handleBlur = () => {
        const currentValue = form.getValues(name);
        if (currentValue !== undefined && currentValue !== null && currentValue !== "") {
            const numValue = typeof currentValue === "string" ? parseFloat(currentValue) : currentValue;
            if (!isNaN(numValue)) {
                setDisplayValue(formatCurrency(numValue));
            }
        }
    };

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
        // Seleccionar todo el texto al hacer foco
        e.target.select();
    };

    return (
        <FormField
            control={form.control}
            name={name}
            render={({ field }) => (
                <FormItem>
                    <FormLabel>{label}</FormLabel>
                    <FormControl>
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                                $
                            </span>
                            <Input
                                {...field}
                                type="text"
                                inputMode="decimal"
                                placeholder={placeholder}
                                disabled={disabled}
                                value={displayValue}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                onFocus={handleFocus}
                                className="pl-7"
                            />
                        </div>
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />
    );
}
