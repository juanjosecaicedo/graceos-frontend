"use client";

import { useFormContext, Controller } from "react-hook-form";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ColorSelectField } from "@/components/form/color-select-field";
import ChruchComboboxField from "@/components/church-field";
import { PhoneInput } from "@/components/ui/phone-input";
import type { MemberFormValues } from "../../validations/memberFormValidation";
import { useTranslation } from "@/context/i18n-context";

export default function PersonalInfoForm({
  isPublic = false,
}: {
  isPublic?: boolean;
}) {
  const form = useFormContext<MemberFormValues>();
  const errors = form.formState.errors.personal;
  const { t } = useTranslation();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <Field data-invalid={!!errors?.firstName}>
          <FieldLabel htmlFor="firstName">
            {t("members.form_fields.personal.first_name")}
          </FieldLabel>
          <Input
            id="firstName"
            {...form.register("personal.firstName")}
            aria-invalid={!!errors?.firstName}
          />
          {errors?.firstName && <FieldError errors={[errors.firstName]} />}
        </Field>
        <Field data-invalid={!!errors?.lastName}>
          <FieldLabel htmlFor="lastName">
            {t("members.form_fields.personal.last_name")}
          </FieldLabel>
          <Input
            id="lastName"
            {...form.register("personal.lastName")}
            aria-invalid={!!errors?.lastName}
          />
          {errors?.lastName && <FieldError errors={[errors.lastName]} />}
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Controller
          name="personal.documentType"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="documentType">
                {t("members.form_fields.personal.document_type")}
              </FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="documentType"
                  aria-invalid={fieldState.invalid}
                >
                  <SelectValue
                    placeholder={t("members.form_fields.personal.select_type")}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="national_id">
                    {t("members.document_type.cedula")}
                  </SelectItem>
                  <SelectItem value="passport">
                    {t("members.document_type.pasaporte")}
                  </SelectItem>
                  <SelectItem value="foreign_id">
                    {t("members.document_type.cedula_extranjeria")}
                  </SelectItem>
                  <SelectItem value="identity_card">
                    {t("members.document_type.tarjeta_identidad")}
                  </SelectItem>
                  <SelectItem value="other">
                    {t("members.document_type.otro")}
                  </SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Field data-invalid={!!errors?.documentNumber}>
          <FieldLabel htmlFor="documentNumber">
            {t("members.form_fields.personal.document_number")}
          </FieldLabel>
          <Input
            id="documentNumber"
            {...form.register("personal.documentNumber")}
            placeholder={t("members.form_fields.personal.document_placeholder")}
            aria-invalid={!!errors?.documentNumber}
          />
          {errors?.documentNumber && (
            <FieldError errors={[errors.documentNumber]} />
          )}
        </Field>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Field data-invalid={!!errors?.email}>
          <FieldLabel htmlFor="email">
            {t("members.form_fields.personal.email")}
          </FieldLabel>
          <Input
            id="email"
            type="email"
            {...form.register("personal.email")}
            aria-invalid={!!errors?.email}
          />
          {errors?.email && <FieldError errors={[errors.email]} />}
        </Field>
        <Controller
          name="personal.phone"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="personal-phone">
                {t("members.form_fields.personal.phone")}
              </FieldLabel>
              <PhoneInput
                id="personal-phone"
                defaultCountry="CO"
                placeholder={
                  t("members.form_fields.personal.phone") ||
                  "Número de teléfono"
                }
                value={field.value}
                onChange={field.onChange}
                aria-invalid={fieldState.invalid}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <Field data-invalid={!!errors?.address}>
        <FieldLabel htmlFor="address">
          {t("members.form_fields.personal.address")}
        </FieldLabel>
        <Input
          id="address"
          {...form.register("personal.address")}
          aria-invalid={!!errors?.address}
        />
        {errors?.address && <FieldError errors={[errors.address]} />}
      </Field>

      <div className="grid grid-cols-3 gap-4">
        <Field data-invalid={!!errors?.birthDate}>
          <FieldLabel htmlFor="birthDate">
            {t("members.form_fields.personal.birth_date")}
          </FieldLabel>
          <Input
            id="birthDate"
            type="date"
            {...form.register("personal.birthDate")}
            aria-invalid={!!errors?.birthDate}
          />
          {errors?.birthDate && <FieldError errors={[errors.birthDate]} />}
        </Field>
        <Controller
          name="personal.gender"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="gender">
                {t("members.form_fields.personal.gender")}
              </FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger id="gender" aria-invalid={fieldState.invalid}>
                  <SelectValue
                    placeholder={t(
                      "members.form_fields.personal.select_gender",
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">
                    {t("members.form_fields.personal.gender_male")}
                  </SelectItem>
                  <SelectItem value="female">
                    {t("members.form_fields.personal.gender_female")}
                  </SelectItem>
                  <SelectItem value="other">
                    {t("members.form_fields.personal.gender_other")}
                  </SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="personal.maritalStatus"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="maritalStatus">
                {t("members.form_fields.personal.marital_status")}
              </FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger
                  id="maritalStatus"
                  aria-invalid={fieldState.invalid}
                >
                  <SelectValue
                    placeholder={t(
                      "members.form_fields.personal.select_marital",
                    )}
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="single">
                    {t("members.form_fields.personal.marital_single")}
                  </SelectItem>
                  <SelectItem value="married">
                    {t("members.form_fields.personal.marital_married")}
                  </SelectItem>
                  <SelectItem value="divorced">
                    {t("members.form_fields.personal.marital_divorced")}
                  </SelectItem>
                  <SelectItem value="widowed">
                    {t("members.form_fields.personal.marital_widowed")}
                  </SelectItem>
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <ColorSelectField
          control={form.control}
          name="personal.color"
          label={t("members.form_fields.personal.color")}
        />
        <Controller
          control={form.control}
          name="personal.churchId"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("members.form_fields.personal.church")}
              </FieldLabel>
              <ChruchComboboxField
                type="openField"
                id={field.name}
                aria-invalid={fieldState.invalid}
                value={field.value ? Number(field.value) : undefined}
                onChange={(val) =>
                  field.onChange(
                    val !== undefined && val !== null ? Number(val) : null,
                  )
                }
                placeholder={t("members.form_fields.personal.church")}
                isPublic={isPublic}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </div>
  );
}
