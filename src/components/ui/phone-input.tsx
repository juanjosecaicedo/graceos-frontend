"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export interface PhoneInputProps
  extends Omit<React.ComponentProps<"input">, "onChange" | "value"> {
  value?: string;
  onChange?: (value: string) => void;
  defaultCountry?: string;
}

export const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ className, value, onChange, defaultCountry, ...props }, ref) => {
    void defaultCountry;
    return (
      <Input
        type="tel"
        ref={ref}
        value={value ?? ""}
        onChange={(e) => onChange?.(e.target.value)}
        className={cn("w-full", className)}
        {...props}
      />
    );
  }
);
PhoneInput.displayName = "PhoneInput";

export default PhoneInput;
