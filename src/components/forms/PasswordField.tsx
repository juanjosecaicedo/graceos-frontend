"use client";

import * as React from "react";
import { useId, useState } from "react";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import type { Control, FieldValues, Path } from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// Cambiamos la forma de obtener las props del Input
interface PasswordFieldProps<T extends FieldValues> extends Omit<React.ComponentProps<typeof Input>, "name"> {
  control: Control<T>;
  name: Path<T>;
  label: string;
}

export function PasswordField<T extends FieldValues>(
  {
    control,
    name,
    label,
    ...props
  }: PasswordFieldProps<T>) {

  const [isVisible, setIsVisible] = useState(false);
  const toggleVisibility = () => setIsVisible((prev) => !prev);
  const id = useId()

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <FormLabel>{label}</FormLabel>
          <FormControl>
            <div className="relative">
              <Input
                id={id}
                type={isVisible ? "text" : "password"}
                {...props} // Pasamos otras props como placeholder, autoComplete, etc.
                {...field} // Conectamos el input con react-hook-form
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={toggleVisibility}
                className="text-muted-foreground h-[44px] focus-visible:ring-ring/50 absolute inset-y-0 inset-e-0 rounded-s-none hover:bg-transparent"
              >
                {isVisible ? (
                  <EyeOffIcon className="h-4 w-4" />
                ) : (
                  <EyeIcon className="h-4 w-4" />
                )}
                <span className="sr-only">
                  {isVisible ? "Ocultar contraseña" : "Mostrar contraseña"}
                </span>
              </Button>
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      )}
    />
  );
}

export default PasswordField;