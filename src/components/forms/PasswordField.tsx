"use client";

import * as React from "react";
import { useId, useState } from "react";
import { EyeIcon, EyeOffIcon, Lock } from "lucide-react";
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
import { cn } from "@/lib/utils";

interface PasswordFieldProps<T extends FieldValues> extends Omit<React.ComponentProps<typeof Input>, "name"> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  icon?: React.ReactNode;
}

export function PasswordField<T extends FieldValues>({
  control,
  name,
  label,
  icon = <Lock className="h-4 w-4 text-muted-foreground" />,
  className,
  ...props
}: PasswordFieldProps<T>) {
  const [isVisible, setIsVisible] = useState(false);
  const toggleVisibility = () => setIsVisible((prev) => !prev);
  const id = useId();

  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {label && <FormLabel className="text-sm font-medium">{label}</FormLabel>}
          <FormControl>
            <div className="relative flex items-center">
              {icon && (
                <div className="pointer-events-none absolute left-3 z-10 text-muted-foreground">
                  {icon}
                </div>
              )}
              <Input
                id={id}
                type={isVisible ? "text" : "password"}
                className={cn(
                  "h-11 transition-all duration-200",
                  icon ? "pl-9 pr-10" : "pr-10",
                  className
                )}
                {...props}
                {...field}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={toggleVisibility}
                tabIndex={-1}
                className="absolute right-0 h-11 w-10 text-muted-foreground hover:text-foreground hover:bg-transparent"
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