"use client";

import { useFormContext } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { SetupFormValues } from "../../validations/setupFormValidation";

export default function ChurchSetupForm() {
  const form = useFormContext<SetupFormValues>();
  const errors = form.formState.errors.church;

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="churchName">Nombre de la Iglesia *</Label>
        <Input
          id="churchName"
          {...form.register("church.name")}
          className={errors?.name ? "border-red-500" : ""}
          placeholder="Ej: Iglesia Central"
        />
        {errors?.name && (
          <p className="text-sm text-red-500">{errors.name.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="churchType">Tipo de Sede *</Label>
          <Select
            value={form.watch("church.type")}
            onValueChange={(value) => form.setValue("church.type", value)}
          >
            <SelectTrigger className={errors?.type ? "border-red-500" : ""}>
              <SelectValue placeholder="Seleccionar tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="central">Iglesia Central</SelectItem>
              <SelectItem value="hija">Iglesia Hija</SelectItem>
              <SelectItem value="celula">Célula</SelectItem>
            </SelectContent>
          </Select>
          {errors?.type && (
            <p className="text-sm text-red-500">{errors.type.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="foundationDate">Fecha de Fundación *</Label>
          <Input
            id="foundationDate"
            type="date"
            {...form.register("church.foundationDate")}
            className={errors?.foundationDate ? "border-red-500" : ""}
          />
          {errors?.foundationDate && (
            <p className="text-sm text-red-500">
              {errors.foundationDate.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Dirección *</Label>
        <Input
          id="address"
          {...form.register("church.address")}
          className={errors?.address ? "border-red-500" : ""}
          placeholder="Calle 123 #45-67"
        />
        {errors?.address && (
          <p className="text-sm text-red-500">{errors.address.message}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="city">Ciudad *</Label>
          <Input
            id="city"
            {...form.register("church.city")}
            className={errors?.city ? "border-red-500" : ""}
            placeholder="Ciudad"
          />
          {errors?.city && (
            <p className="text-sm text-red-500">{errors.city.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="state">Estado/Departamento</Label>
          <Input
            id="state"
            {...form.register("church.state")}
            placeholder="Estado"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="churchEmail">Email de Contacto</Label>
          <Input
            id="churchEmail"
            type="email"
            {...form.register("church.email")}
            placeholder="contacto@iglesia.com"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="churchPhone">Teléfono</Label>
          <Input
            id="churchPhone"
            {...form.register("church.phone")}
            placeholder="+57 300 000 0000"
          />
        </div>
      </div>
    </div>
  );
}
