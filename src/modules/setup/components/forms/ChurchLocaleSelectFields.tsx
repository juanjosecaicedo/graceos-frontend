"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SetupFormValues } from "../../validations/setupFormValidation";

export function ChurchLocaleSelectFields() {
  const form = useFormContext<SetupFormValues>();
  const errors = form.formState.errors.churchDetails;
  const systemTimezone = useWatch({ control: form.control, name: "churchDetails.system_timezone" });
  const systemLanguage = useWatch({ control: form.control, name: "churchDetails.system_language" });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="systemTimezone">Zona Horaria *</Label>
        <Select
          value={systemTimezone}
          onValueChange={(value) => form.setValue("churchDetails.system_timezone", value)}
        >
          <SelectTrigger className={errors?.system_timezone ? "border-red-500" : ""}>
            <SelectValue placeholder="Seleccionar zona horaria" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="America/Bogota">Bogotá (GMT-5)</SelectItem>
            <SelectItem value="America/Mexico_City">Ciudad de México (GMT-6)</SelectItem>
            <SelectItem value="America/New_York">Nueva York (GMT-5)</SelectItem>
            <SelectItem value="America/Argentina/Buenos_Aires">Buenos Aires (GMT-3)</SelectItem>
            <SelectItem value="Europe/Madrid">Madrid (GMT+1)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="systemLanguage">Idioma *</Label>
        <Select
          value={systemLanguage}
          onValueChange={(value) => form.setValue("churchDetails.system_language", value)}
        >
          <SelectTrigger className={errors?.system_language ? "border-red-500" : ""}>
            <SelectValue placeholder="Seleccionar idioma" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="es">Español</SelectItem>
            <SelectItem value="en">English</SelectItem>
            <SelectItem value="pt">Português</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
