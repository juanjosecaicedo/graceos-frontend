"use client";

import Link from "next/link";
import { Controller, useForm, useWatch } from "react-hook-form";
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
import { Label } from "@/components/ui/label";
import ChurchField from "@/components/forms/ChurchField";
import DateField from "@/components/form/date-field";
import PriceField from "@/components/form/price-field";
import MemberComboboxField from "@/components/member-field";
import { useTranslation } from "@/context/i18n-context";
import { getInventorySchema, InventoryFormData } from "../validations";
import { InventoryCondition } from "../types";
import { Switch } from "@/components/ui/switch";
import { Loader2, Wrench } from "lucide-react";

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
      requires_maintenance: initialData?.requires_maintenance ?? false,
      maintenance_frequency_days:
        initialData?.maintenance_frequency_days ?? undefined,
      next_maintenance_at: initialData?.next_maintenance_at ?? undefined,
    },
  });

  const requiresMaintenance = useWatch({
    control: form.control,
    name: "requires_maintenance",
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

          <PriceField
            form={form}
            name="acquisition_value"
            label={`${t("inventories.fields.acquisition_value")} *`}
            placeholder="0.00"
            disabled={isSubmitting}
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

        {/* Mantenimiento Periódico */}
        <div className="rounded-xl border p-4 bg-muted/20 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Wrench
                className="size-4 text-primary shrink-0"
                aria-hidden="true"
              />
              <div>
                <Label
                  htmlFor="requires_maintenance"
                  className="text-xs font-semibold cursor-pointer"
                >
                  {t("inventories.fields.requires_maintenance")}
                </Label>
                <p
                  id="requires_maintenance_desc"
                  className="text-[11px] text-muted-foreground"
                >
                  {t("inventories.fields.requires_maintenance_description")}
                </p>
              </div>
            </div>
            <Controller
              name="requires_maintenance"
              control={form.control}
              render={({ field }) => (
                <Switch
                  id="requires_maintenance"
                  aria-describedby="requires_maintenance_desc"
                  checked={Boolean(field.value)}
                  onCheckedChange={field.onChange}
                  disabled={isSubmitting}
                />
              )}
            />
          </div>

          {requiresMaintenance && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t">
              <Controller
                name="maintenance_frequency_days"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      {t("inventories.fields.maintenance_frequency_days")}
                    </FieldLabel>
                    <Input
                      {...field}
                      id={field.name}
                      type="number"
                      min="1"
                      placeholder={t(
                        "inventories.fields.maintenance_frequency_placeholder",
                      )}
                      aria-invalid={fieldState.invalid}
                      disabled={isSubmitting}
                      value={field.value ?? ""}
                      onChange={(e) =>
                        field.onChange(
                          e.target.value ? Number(e.target.value) : undefined,
                        )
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
                name="next_maintenance_at"
                label={t("inventories.fields.next_maintenance_at")}
                placeholder={t("forms.date_field.placeholder")}
                disabled={isSubmitting}
              />
            </div>
          )}
        </div>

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
          {isSubmitting && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
          )}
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
