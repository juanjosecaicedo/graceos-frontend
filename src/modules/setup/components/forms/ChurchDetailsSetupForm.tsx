"use client";

import { useFormContext } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { SetupFormValues } from "../../validations/setupFormValidation";
import { ChurchLocaleSelectFields } from "./ChurchLocaleSelectFields";

export default function ChurchDetailsSetupForm() {
  const form = useFormContext<SetupFormValues>();
  const errors = form.formState.errors.churchDetails;

  return (
    <div className="space-y-6">
      <div className="space-y-1 mb-4">
        <h3 className="text-lg font-medium">Información Detallada</h3>
        <p className="text-sm text-muted-foreground">
          Configure la información básica que se mostrará en toda la aplicación.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="appName">Nombre de la Iglesia/App *</Label>
          <Input
            id="appName"
            {...form.register("churchDetails.app_name")}
            className={errors?.app_name ? "border-red-500" : ""}
            placeholder="Mi Iglesia"
          />
          {errors?.app_name && (
            <p className="text-sm text-red-500">{errors.app_name.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="appEmail">Email de Contacto</Label>
          <Input
            id="appEmail"
            type="email"
            {...form.register("churchDetails.app_email")}
            placeholder="contacto@iglesia.org"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="appAddress">Dirección Física</Label>
        <Textarea
          id="appAddress"
          {...form.register("churchDetails.app_address")}
          placeholder="Dirección completa"
          className="min-h-[80px]"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="appPhone">Teléfono</Label>
          <Input id="appPhone" {...form.register("churchDetails.app_phone")} placeholder="3222122122" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="appWebsite">Sitio Web</Label>
          <Input
            id="appWebsite"
            {...form.register("churchDetails.app_website")}
            placeholder="https://www.miiglesia.org"
          />
          {errors?.app_website && (
            <p className="text-sm text-red-500">{errors.app_website.message}</p>
          )}
        </div>
      </div>

      <ChurchLocaleSelectFields />
    </div>
  );
}
