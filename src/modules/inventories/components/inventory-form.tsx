"use client";

import Link from "next/link";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import ChurchField from "@/components/forms/ChurchField";
import DateField from "@/components/form/date-field";
import MemberComboboxField from "@/components/member-field";
import { useTranslation } from "@/context/i18n-context";
import { getInventorySchema, InventoryFormData } from "../validations";
import { InventoryCondition } from "../types";
import { Loader2 } from "lucide-react";

interface InventoryFormProps {
  mode: "create" | "edit";
  initialData?: Partial<InventoryFormData>;
  id?: string | number;
  onSubmit: (data: InventoryFormData) => Promise<void>;
  isSubmitting?: boolean;
}

const conditionsList: InventoryCondition[] = [
  "new",
  "used",
  "good",
  "repaired",
  "damaged",
  "out_of_service",
];

export function InventoryForm({
  mode,
  initialData,
  onSubmit,
  isSubmitting = false,
}: InventoryFormProps) {
  const { t } = useTranslation();

  const form = useForm<InventoryFormData>({
    resolver: zodResolver(getInventorySchema(t)),
    defaultValues: {
      name: initialData?.name ?? "",
      code: initialData?.code ?? "",
      condition: initialData?.condition ?? "new",
      location: initialData?.location ?? "",
      quantity: initialData?.quantity ?? 1,
      acquisition_value: initialData?.acquisition_value ?? 0,
      acquisition_date: initialData?.acquisition_date ?? undefined,
      expiration_date: initialData?.expiration_date ?? undefined,
      notes: initialData?.notes ?? "",
      description: initialData?.description ?? "",
      responsible_id: initialData?.responsible_id ?? undefined,
      church_id: initialData?.church_id ?? undefined,
    },
  });

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      <FieldGroup className="space-y-6">
        {/* Row 1: Código y Nombre */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Controller
            name="code"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("inventories.fields.code")} *
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  placeholder={t("inventories.fields.code_placeholder")}
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("inventories.fields.name")} *
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  placeholder={t("inventories.fields.name_placeholder")}
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>

        {/* Row 2: Condición y Ubicación */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Controller
            name="condition"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("inventories.fields.condition")} *
                </FieldLabel>
                <Select
                  value={field.value}
                  onValueChange={field.onChange}
                  disabled={isSubmitting}
                >
                  <SelectTrigger
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    className="w-full"
                  >
                    <SelectValue
                      placeholder={t(
                        "inventories.fields.condition_placeholder",
                      )}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {conditionsList.map((cond) => (
                      <SelectItem key={cond} value={cond}>
                        {t(`inventories.conditions.${cond}`)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="location"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("inventories.fields.location")} *
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  placeholder={t("inventories.fields.location_placeholder")}
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />
        </div>

        {/* Row 3: Cantidad, Valor y Fecha de Adquisición */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Controller
            name="quantity"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("inventories.fields.quantity")} *
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="number"
                  min={0}
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(parseInt(e.target.value) || 0)
                  }
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <Controller
            name="acquisition_value"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>
                  {t("inventories.fields.acquisition_value")} *
                </FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  type="number"
                  step="0.01"
                  min={0}
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting}
                  value={field.value ?? ""}
                  onChange={(e) =>
                    field.onChange(parseFloat(e.target.value) || 0)
                  }
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <DateField
            form={form}
            name="acquisition_date"
            label={t("inventories.fields.acquisition_date")}
            placeholder={t("forms.date_field.placeholder")}
            disabled={isSubmitting}
          />
        </div>

        {/* Row 4: Fecha de Vencimiento, Responsable e Iglesia */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <DateField
            form={form}
            name="expiration_date"
            label={t("inventories.fields.expiration_date")}
            placeholder={t("forms.date_field.placeholder")}
            disabled={isSubmitting}
          />

          <Controller
            name="responsible_id"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                className="flex flex-col"
              >
                <FieldLabel htmlFor={field.name}>
                  {t("inventories.fields.responsible")}
                </FieldLabel>
                <MemberComboboxField
                  id={field.name}
                  type="openField"
                  value={field.value ? Number(field.value) : undefined}
                  onChange={(val) => field.onChange(val ?? undefined)}
                  placeholder={t("inventories.fields.responsible_placeholder")}
                  disabled={isSubmitting}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.invalid && (
                  <FieldError errors={[fieldState.error]} />
                )}
              </Field>
            )}
          />

          <ChurchField
            form={form}
            name="church_id"
            label={t("inventories.fields.church") + " *"}
            placeholder={t("inventories.fields.church_placeholder")}
            disabled={isSubmitting}
          />
        </div>

        {/* Row 5: Descripción */}
        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("inventories.fields.description")}
              </FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                rows={3}
                placeholder={t("inventories.fields.description_placeholder")}
                className="resize-none"
                aria-invalid={fieldState.invalid}
                disabled={isSubmitting}
                value={field.value ?? ""}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Row 6: Notas */}
        <Controller
          name="notes"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name}>
                {t("inventories.fields.notes")}
              </FieldLabel>
              <Textarea
                {...field}
                id={field.name}
                rows={3}
                placeholder={t("inventories.fields.notes_placeholder")}
                className="resize-none"
                aria-invalid={fieldState.invalid}
                disabled={isSubmitting}
                value={field.value ?? ""}
              />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>

      {/* Acciones */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t">
        <Button variant="outline" type="button" asChild disabled={isSubmitting}>
          <Link href="/inventory">{t("inventories.actions.cancel")}</Link>
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isSubmitting
            ? t("inventories.actions.saving")
            : mode === "create"
              ? t("inventories.actions.create")
              : t("inventories.actions.save")}
        </Button>
      </div>
    </form>
  );
}
