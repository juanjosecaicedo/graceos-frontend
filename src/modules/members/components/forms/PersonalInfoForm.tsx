'use client'

import { useFormContext } from "react-hook-form"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ColorSelectField } from "@/components/forms/ColorSelectField"
import ChurchField from "@/components/forms/ChurchField"
import type { MemberFormValues } from "../../validations/memberFormValidation"
import { useTranslation } from "@/context/i18n-context"

export default function PersonalInfoForm({ isPublic = false }: { isPublic?: boolean }) {
  const form = useFormContext<MemberFormValues>()
  const errors = form.formState.errors.personal
  const { t } = useTranslation()

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">{t("members.form_fields.personal.first_name")}</Label>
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
          <Label htmlFor="lastName">{t("members.form_fields.personal.last_name")}</Label>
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
          <Label htmlFor="documentType">{t("members.form_fields.personal.document_type")}</Label>
          <Select
            value={form.watch("personal.documentType")}
            onValueChange={(value) => form.setValue("personal.documentType", value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder={t("members.form_fields.personal.select_type")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="cedula">{t("members.document_type.cedula")}</SelectItem>
              <SelectItem value="pasaporte">{t("members.document_type.pasaporte")}</SelectItem>
              <SelectItem value="cedula_extranjeria">{t("members.document_type.cedula_extranjeria")}</SelectItem>
              <SelectItem value="tarjeta_identidad">{t("members.document_type.tarjeta_identidad")}</SelectItem>
              <SelectItem value="otro">{t("members.document_type.otro")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="documentNumber">{t("members.form_fields.personal.document_number")}</Label>
          <Input
            id="documentNumber"
            {...form.register("personal.documentNumber")}
            placeholder={t("members.form_fields.personal.document_placeholder")}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="email">{t("members.form_fields.personal.email")}</Label>
          <Input id="email" type="email" {...form.register("personal.email")} />
          {errors?.email && (
            <p className="text-sm text-red-500">{errors.email.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">{t("members.form_fields.personal.phone")}</Label>
          <Input id="phone" {...form.register("personal.phone")} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">{t("members.form_fields.personal.address")}</Label>
        <Input id="address" {...form.register("personal.address")} />
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="birthDate">{t("members.form_fields.personal.birth_date")}</Label>
          <Input id="birthDate" type="date" {...form.register("personal.birthDate")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="gender">{t("members.form_fields.personal.gender")}</Label>
          <Select
            value={form.watch("personal.gender")}
            onValueChange={(value) => form.setValue("personal.gender", value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder={t("members.form_fields.personal.select_gender")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="masculino">{t("members.form_fields.personal.gender_male")}</SelectItem>
              <SelectItem value="femenino">{t("members.form_fields.personal.gender_female")}</SelectItem>
              <SelectItem value="otro">{t("members.form_fields.personal.gender_other")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="maritalStatus">{t("members.form_fields.personal.marital_status")}</Label>
          <Select
            value={form.watch("personal.maritalStatus")}
            onValueChange={(value) => form.setValue("personal.maritalStatus", value as any)}
          >
            <SelectTrigger>
              <SelectValue placeholder={t("members.form_fields.personal.select_marital")} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="soltero">{t("members.form_fields.personal.marital_single")}</SelectItem>
              <SelectItem value="casado">{t("members.form_fields.personal.marital_married")}</SelectItem>
              <SelectItem value="divorciado">{t("members.form_fields.personal.marital_divorced")}</SelectItem>
              <SelectItem value="viudo">{t("members.form_fields.personal.marital_widowed")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <ColorSelectField control={form.control} name="personal.color" label={t("members.form_fields.personal.color")} />
        <ChurchField form={form} name="personal.churchId" label={t("members.form_fields.personal.church")} isPublic={isPublic} />
      </div>
    </div>
  )
}
