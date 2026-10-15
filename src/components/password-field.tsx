"use client";

import * as React from "react";
import { useId, useState } from "react";
import { EyeIcon, EyeOffIcon, Lock } from "lucide-react";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { cn } from "cn";
import { Field, FieldContent, FieldError, FieldLabel } from "./ui/field";
import { InputGroup, InputGroupAddon, InputGroupInput } from "./ui/input-group";

interface PasswordFieldProps<T extends FieldValues> extends Omit<
  React.ComponentProps<typeof Input>,
  "name"
> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  icon?: React.ReactNode;
}

export default function PasswordField<T extends FieldValues>({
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
    <Controller<T>
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid}>
          <FieldContent>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <InputGroup>
              <InputGroupInput
                id={id}
                aria-invalid={fieldState.invalid}
                placeholder={props.placeholder}
                autoComplete="on"
                className={cn(
                  "transition-all duration-200",

                  className,
                )}
                type={isVisible ? "text" : "password"}
                {...props}
                {...field}
              />
              <InputGroupAddon>{icon}</InputGroupAddon>
              <InputGroupAddon align="inline-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={toggleVisibility}
                  tabIndex={-1}
                  className="right-0 h-11 w-10 text-muted-foreground hover:text-foreground hover:bg-transparent"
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
              </InputGroupAddon>
            </InputGroup>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </FieldContent>
        </Field>
      )}
    />
  );
}
