'use client'

import { useFormContext } from "react-hook-form"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { MemberFormValues } from "../../validations/memberFormValidation"

export default function MinisterialInfoForm() {
  const form = useFormContext<MemberFormValues>()
  const errors = form.formState.errors.ministerial

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="membershipDate">Fecha de Membresía</Label>
          <Input
            id="membershipDate"
            type="date"
            {...form.register("ministerial.membershipDate")}
            className={errors?.membershipDate ? "border-red-500" : ""}
          />
          {errors?.membershipDate && (
            <p className="text-sm text-red-500">{errors.membershipDate.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="spiritualLevel">Nivel Espiritual *</Label>
          <Select
            value={form.watch("ministerial.spiritualLevel")}
            onValueChange={(value) => form.setValue("ministerial.spiritualLevel", value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar nivel" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="new_believer">Nuevo Creyente</SelectItem>
              <SelectItem value="growing">Creciendo</SelectItem>
              <SelectItem value="mature">Maduro</SelectItem>
              <SelectItem value="leader">Líder</SelectItem>
            </SelectContent>
          </Select>
          {errors?.spiritualLevel && (
            <p className="text-sm text-red-500">{errors.spiritualLevel.message}</p>
          )}
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <Checkbox
          id="baptized"
          checked={form.watch("ministerial.baptized")}
          onCheckedChange={(checked) => form.setValue("ministerial.baptized", checked as boolean)}
        />
        <Label htmlFor="baptized">¿Está bautizado?</Label>
      </div>

      {form.watch("ministerial.baptized") && (
        <div className="space-y-2">
          <Label htmlFor="baptismDate">Fecha de Bautismo</Label>
          <Input id="baptismDate" type="date" {...form.register("ministerial.baptismDate")} />
        </div>
      )}

      <div className="flex items-center space-x-2">
        <Checkbox
          id="isPastor"
          checked={form.watch("ministerial.isPastor")}
          onCheckedChange={(checked) => form.setValue("ministerial.isPastor", checked as boolean)}
        />
        <Label htmlFor="isPastor">¿Es pastor?</Label>
      </div>

      <div className="space-y-2">
        <Label htmlFor="skills">Habilidades y Talentos</Label>
        <Textarea
          id="skills"
          placeholder="Ej: Guitarra, Canto, Organización, Liderazgo..."
          {...form.register("ministerial.skills")}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="availability">Disponibilidad</Label>
        <Textarea
          id="availability"
          placeholder="Ej: Domingos, Miércoles por la noche, Sábados..."
          {...form.register("ministerial.availability")}
        />
      </div>
    </div>
  )
}
