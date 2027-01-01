"use client";

import { useId, useState } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTranslation } from "@/context/i18n-context";
import type { BuyerValue } from "../../validations";
import { BuyerOptions } from "./buyer-options";

/** Un miembro, o el nombre de quien no lo es. */
export function BuyerField<T extends FieldValues>({ control, name, label, isOptional }: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  control: Control<T, unknown, any>;
  name: FieldPath<T>;
  label: string;
  isOptional?: boolean;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <Controller control={control} name={name} render={({ field, fieldState: { invalid, error } }) => {
      const value: BuyerValue = field.value;
      const pick = (next: BuyerValue) => {
        field.onChange(next);
        setOpen(false);
      };
      return (
        <Field data-invalid={invalid} className="gap-2">
          <FieldLabel htmlFor={id} className="gap-1 font-semibold">
            {label}{isOptional && <span className="font-normal text-muted-foreground">{t("eventCollections.form.optional")}</span>}
          </FieldLabel>
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                ref={field.ref}
                id={id}
                type="button"
                variant="outline"
                role="combobox"
                aria-expanded={open}
                aria-invalid={invalid}
                aria-describedby={invalid ? `${id}-error` : undefined}
                className="h-11 w-full justify-between bg-card font-normal"
              >
                <span className={`truncate ${value.label ? "" : "text-muted-foreground"}`}>{value.label || t("eventCollections.buyer.placeholder")}</span>
                <ChevronsUpDown aria-hidden="true" className="opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-(--radix-popover-trigger-width) min-w-64 p-0" align="start">
              <BuyerOptions value={value} onPick={pick} />
            </PopoverContent>
          </Popover>
          {invalid && <FieldError id={`${id}-error`} errors={[error]} />}
        </Field>
      );
    }} />
  );
}
