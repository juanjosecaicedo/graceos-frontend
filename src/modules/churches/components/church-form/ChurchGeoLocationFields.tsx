"use client";

import { Controller, type Control, type UseFormSetValue } from "react-hook-form";
import { MapPin } from "lucide-react";
import type { ChurchFormData } from "@/modules/churches/validations";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  control: Control<ChurchFormData>;
  setValue: UseFormSetValue<ChurchFormData>;
}

export function ChurchGeoLocationFields({ control, setValue }: Props) {
  const { t } = useTranslation();

  const handleGetCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setValue("latitude", pos.coords.latitude.toString());
        setValue("longitude", pos.coords.longitude.toString());
      });
    }
  };

  return (
    <div className="flex gap-4 w-full items-end">
      <Controller
        control={control}
        name="latitude"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="w-full">
            <FieldLabel htmlFor={field.name}>{t("churches.form.latitude_label")}</FieldLabel>
            <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder={t("churches.form.latitude_placeholder")} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={control}
        name="longitude"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="w-full">
            <FieldLabel htmlFor={field.name}>{t("churches.form.longitude_label")}</FieldLabel>
            <Input {...field} id={field.name} aria-invalid={fieldState.invalid} placeholder={t("churches.form.longitude_placeholder")} value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <div className="shrink-0 mb-0.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button type="button" variant="secondary" aria-label={t("churches.form.use_my_location")} title={t("churches.form.use_my_location")} onClick={handleGetCurrentLocation}>
              <MapPin className="w-4 h-4" aria-hidden="true" />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>{t("churches.form.use_my_location")}</p></TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}

