"use client";

import { useFormContext, useWatch } from "react-hook-form";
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

export function ChurchTypeAndDateFields() {
  const form = useFormContext<SetupFormValues>();
  const errors = form.formState.errors.church;
  const churchType = useWatch({ control: form.control, name: "church.type" });

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="churchType">Tipo de Sede *</Label>
        <Select value={churchType} onValueChange={(value) => form.setValue("church.type", value)}>
          <SelectTrigger className={errors?.type ? "border-red-500" : ""}>
            <SelectValue placeholder="Seleccionar tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="central">Iglesia Central</SelectItem>
            <SelectItem value="hija">Iglesia Hija</SelectItem>
            <SelectItem value="celula">Célula</SelectItem>
          </SelectContent>
        </Select>
        {errors?.type && <p className="text-sm text-red-500">{errors.type.message}</p>}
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
          <p className="text-sm text-red-500">{errors.foundationDate.message}</p>
        )}
      </div>
    </div>
  );
}
