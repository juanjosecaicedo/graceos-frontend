'use client'

import { useFormContext } from "react-hook-form"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ColorSelectField } from "@/components/forms/ColorSelectField"
import ChurchField from "@/components/forms/ChurchField"
import type { MemberFormValues } from "../../validations/memberFormValidation"

export default function PersonalInfoForm() {
  const form = useFormContext<MemberFormValues>()
  const errors = form.formState.errors.personal

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">Nombre *</Label>
          <Input
            id="firstName"
            {...form.register("personal.firstName")}
            className={errors?.firstName ? "border-red-500" : ""}
          />
          {errors?.firstName && (
            <p className="text-sm text-red-500">{errors.firstName.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="lastName">Apellido *</Label>
          <Input
            id="lastName"
            {...form.register("personal.lastName")}
            className={errors?.lastName ? "border-red-500" : ""}
          />
          {errors?.lastName && (
            <p className="text-sm text-red-500">{errors.lastName.message}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="documentType">Tipo de Documento</Label>
          <Select
            value={form.watch("personal.documentType")}
            onValueChange={(value) => form.setValue("personal.documentType", value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cedula">Cédula</SelectItem>
              <SelectItem value="pasaporte">Pasaporte</SelectItem>
              <SelectItem value="cedula_extranjeria">Cédula de Extranjería</SelectItem>
              <SelectItem value="tarjeta_identidad">Tarjeta de Identidad</SelectItem>
              <SelectItem value="otro">Otro</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="documentNumber">Número de Documento</Label>
          <Input
            id="documentNumber"
            {...form.register("personal.documentNumber")}
            placeholder="Ej: 12345678"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" {...form.register("personal.email")} />
          {errors?.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Teléfono</Label>
          <Input id="phone" {...form.register("personal.phone")} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">Dirección</Label>
        <Input id="address" {...form.register("personal.address")} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="birthDate">Fecha de Nacimiento</Label>
          <Input id="birthDate" type="date" {...form.register("personal.birthDate")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="gender">Género</Label>
          <Select
            value={form.watch("personal.gender")}
            onValueChange={(value) => form.setValue("personal.gender", value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="masculino">Masculino</SelectItem>
              <SelectItem value="femenino">Femenino</SelectItem>
              <SelectItem value="otro">Otro</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="maritalStatus">Estado Civil</Label>
          <Select
            value={form.watch("personal.maritalStatus")}
            onValueChange={(value) => form.setValue("personal.maritalStatus", value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Seleccionar" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="soltero">Soltero</SelectItem>
              <SelectItem value="casado">Casado</SelectItem>
              <SelectItem value="divorciado">Divorciado</SelectItem>
              <SelectItem value="viudo">Viudo</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <ColorSelectField control={form.control} name="personal.color" label="Color" />
        <ChurchField form={form} name="personal.churchId" label="Seleccione la iglesia" />
      </div>
    </div>
  )
}
