"use client";

import { useState } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { LocateFixed, Search, Loader2 } from "lucide-react";
import type { EventFormData } from "@/modules/events/validations";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";

interface Props {
  form: UseFormReturn<EventFormData>;
}

export function EventGeoLocationFields({ form }: Props) {
  const { t } = useTranslation();
  const [geocoding, setGeocoding] = useState(false);

  const handleGetCurrentLocation = () => {
    navigator.geolocation?.getCurrentPosition((pos) => {
      form.setValue("latitude", pos.coords.latitude.toFixed(6), { shouldValidate: true });
      form.setValue("longitude", pos.coords.longitude.toFixed(6), { shouldValidate: true });
    });
  };

  const handleGeocodeAddress = async () => {
    const address = form.getValues("location")?.trim();
    if (!address) return void toast.warning(t("events.form.geocode_address_empty"));
    setGeocoding(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`);
      const data = await res.json();
      if (Array.isArray(data) && data[0]?.lat && data[0]?.lon) {
        form.setValue("latitude", Number(data[0].lat).toFixed(6), { shouldValidate: true });
        form.setValue("longitude", Number(data[0].lon).toFixed(6), { shouldValidate: true });
        toast.success(t("events.form.geocode_success"));
      } else {
        toast.error(t("events.form.geocode_not_found"));
      }
    } catch {
      toast.error(t("events.form.geocode_not_found"));
    } finally {
      setGeocoding(false);
    }
  };

  return (
    <div className="flex gap-3 w-full items-end">
      <Controller
        control={form.control}
        name="latitude"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="w-full">
            <FieldLabel htmlFor={field.name}>{t("events.form.latitude_label")}</FieldLabel>
            <Input {...field} id={field.name} placeholder="4.609710" value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <Controller
        control={form.control}
        name="longitude"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="w-full">
            <FieldLabel htmlFor={field.name}>{t("events.form.longitude_label")}</FieldLabel>
            <Input {...field} id={field.name} placeholder="-74.081750" value={field.value ?? ""} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
      <div className="flex gap-1.5 shrink-0 mb-0.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button type="button" variant="secondary" disabled={geocoding} onClick={handleGeocodeAddress}>
              {geocoding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>{t("events.form.search_coordinates_by_address")}</p></TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button type="button" variant="secondary" onClick={handleGetCurrentLocation}>
              <LocateFixed className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent><p>{t("churches.form.use_my_location")}</p></TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
