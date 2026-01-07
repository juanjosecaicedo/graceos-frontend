'use client'

import { useFormContext } from "react-hook-form"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { MemberFormValues } from "../../validations/memberFormValidation"

export default function AdditionalInfoForm() {
  const form = useFormContext<MemberFormValues>()
  const errors = form.formState.errors.additional

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="emergencyContact">Contacto de Emergencia *</Label>
        <Input
          id="emergencyContact"
          {...form.register("additional.emergencyContact")}
          placeholder="Nombre - Teléfono - Relación"
          className={errors?.emergencyContact ? "border-red-500" : ""}
        />
        {errors?.emergencyContact && (
          <p className="text-sm text-red-500">{errors.emergencyContact.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="status">Estado del Miembro</Label>
        <Select
          value={form.watch("additional.status")}
          onValueChange={(value) => form.setValue("additional.status", value as any)}
        >
          <SelectTrigger>
            <SelectValue placeholder="Seleccionar estado" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="activo">Activo</SelectItem>
            <SelectItem value="inactivo">Inactivo</SelectItem>
            <SelectItem value="transferido">Transferido</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notas Adicionales</Label>
        <Textarea
          id="notes"
          placeholder="Información adicional sobre el miembro..."
          rows={4}
          {...form.register("additional.notes")}
        />
      </div>
    </div>
  )
}
