'use client'

import { useFormContext } from "react-hook-form"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { MemberFormValues } from "../../validations/memberFormValidation"

export default function EmploymentInfoForm() {
  const form = useFormContext<MemberFormValues>()
  const errors = form.formState.errors.employment

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-2">
        <Checkbox
          id="isEmployee"
          checked={form.watch("employment.isEmployee")}
          onCheckedChange={(checked) => form.setValue("employment.isEmployee", checked as boolean)}
        />
        <Label htmlFor="isEmployee">¿Es empleado de la iglesia?</Label>
      </div>

      {form.watch("employment.isEmployee") && (
        <>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="employeeId">ID de Empleado</Label>
              <Input id="employeeId" {...form.register("employment.employeeId")} placeholder="EMP001" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hireDate">Fecha de Contratación</Label>
              <Input id="hireDate" type="date" {...form.register("employment.hireDate")} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="position">Posición</Label>
              <Input
                id="position"
                {...form.register("employment.position")}
                placeholder="Coordinador de Música"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Departamento</Label>
              <Input
                id="department"
                {...form.register("employment.department")}
                placeholder="Ministerio de Alabanza"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="salary">Salario</Label>
              <Input
                id="salary"
                type="number"
                step="0.01"
                {...form.register("employment.salary")}
                placeholder="2500.00"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="employmentStatus">Estado Laboral</Label>
              <Select
                value={form.watch("employment.employmentStatus")}
                onValueChange={(value) => form.setValue("employment.employmentStatus", value as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar estado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="activo">Activo</SelectItem>
                  <SelectItem value="inactivo">Inactivo</SelectItem>
                  <SelectItem value="terminado">Terminado</SelectItem>
                  <SelectItem value="en_licencia">En Licencia</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </>
      )}

      {!form.watch("employment.isEmployee") && (
        <div className="text-center py-8 text-muted-foreground">
          <p>Este miembro no es empleado de la iglesia.</p>
          <p className="text-sm mt-2">Marca la casilla superior si deseas agregar información laboral.</p>
        </div>
      )}
    </div>
  )
}
