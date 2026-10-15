"use client";

import { useFormContext } from "react-hook-form";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import type { SetupFormValues } from "../../validations/setupFormValidation";

export default function AdminUserSetupForm() {
  const form = useFormContext<SetupFormValues>();
  const errors = form.formState.errors.admin;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="adminFirstName">Nombre *</Label>
          <Input
            id="adminFirstName"
            {...form.register("admin.firstName")}
            className={errors?.firstName ? "border-red-500" : ""}
            placeholder="Administrador"
          />
          {errors?.firstName && (
            <p className="text-sm text-red-500">{errors.firstName.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="adminLastName">Apellido *</Label>
          <Input
            id="adminLastName"
            {...form.register("admin.lastName")}
            className={errors?.lastName ? "border-red-500" : ""}
            placeholder="Principal"
          />
          {errors?.lastName && (
            <p className="text-sm text-red-500">{errors.lastName.message}</p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="adminEmail">Email de Acceso *</Label>
        <Input
          id="adminEmail"
          type="email"
          {...form.register("admin.email")}
          className={errors?.email ? "border-red-500" : ""}
          placeholder="admin@iglesia.com"
        />
        {errors?.email && (
          <p className="text-sm text-red-500">{errors.email.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="adminPhone">Teléfono *</Label>
        <Input
          id="adminPhone"
          {...form.register("admin.phone")}
          className={errors?.phone ? "border-red-500" : ""}
          placeholder="+57 300 000 0000"
        />
        {errors?.phone && (
          <p className="text-sm text-red-500">{errors.phone.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="adminPassword">Contraseña Maestra *</Label>
        <Input
          id="adminPassword"
          type="password"
          {...form.register("admin.password")}
          className={errors?.password ? "border-red-500" : ""}
          placeholder="******"
        />
        {errors?.password && (
          <p className="text-sm text-red-500">{errors.password.message}</p>
        )}
        <p className="text-xs text-muted-foreground">
          Esta será la cuenta de administrador global del sistema.
        </p>
      </div>
    </div>
  );
}
