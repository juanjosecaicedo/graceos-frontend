"use client";

import { Control, Controller } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { splitAge } from "../../types";
import { KidRoomFormValues } from "../../validations/room";

interface Props {
  control: Control<KidRoomFormValues>;
  name: "min_age_months" | "max_age_months";
  label: string;
}

const toInt = (value: string) => Math.max(0, Number.parseInt(value || "0", 10) || 0);

/** Age typed as years + months, stored in months. */
export function RoomAgeField({ control, name, label }: Props) {
  const { t } = useTranslation();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const { years, months } = splitAge(field.value);
        return (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={`${name}-years`}>{label}</FieldLabel>
            <div className="flex gap-2">
              <Input
                id={`${name}-years`} type="number" min={0} max={20} value={years}
                aria-label={t("kids_checkin.rooms.form.years")}
                onChange={(e) => field.onChange(toInt(e.target.value) * 12 + months)}
              />
              <Input
                type="number" min={0} max={11} value={months}
                aria-label={t("kids_checkin.rooms.form.months")}
                onChange={(e) => field.onChange(years * 12 + Math.min(11, toInt(e.target.value)))}
              />
            </div>
            <p className="text-xs text-muted-foreground">{t("kids_checkin.age", { years, months })}</p>
            {fieldState.error && <FieldError errors={[fieldState.error]} />}
          </Field>
        );
      }}
    />
  );
}
