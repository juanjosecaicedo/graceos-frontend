"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { CreateStickerPackData, StickerPackResource } from "../types";
import { StickerPackFormValues, createStickerPackSchema } from "../validations";

interface Props {
  initialData?: StickerPackResource;
  isPending: boolean;
  onCancel: () => void;
  onSubmit: (data: CreateStickerPackData) => Promise<void>;
}

export function StickerPackForm({ initialData, isPending, onCancel, onSubmit }: Props) {
  const { t } = useTranslation();
  const a = initialData?.attributes;
  const form = useForm<StickerPackFormValues>({
    resolver: zodResolver(createStickerPackSchema(t)),
    defaultValues: { name: a?.name ?? "", is_active: a?.is_active ?? true },
  });

  return (
    <form onSubmit={form.handleSubmit((v) => onSubmit(v))} className="space-y-5">
      <FieldGroup className="gap-4">
        <Controller control={form.control} name="name" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("stickers.form.name_label")} *</FieldLabel>
            <Input id={field.name} {...field} placeholder={t("stickers.form.name_placeholder")} />
            <FieldDescription>{t("stickers.form.name_help")}</FieldDescription>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
        <Controller control={form.control} name="is_active" render={({ field }) => (
          <Field className="flex flex-row items-center justify-between gap-4 rounded-lg border p-3">
            <div>
              <FieldLabel htmlFor={field.name}>{t("stickers.form.is_active_label")}</FieldLabel>
              <FieldDescription>{t("stickers.form.is_active_help")}</FieldDescription>
            </div>
            <Switch id={field.name} checked={field.value} onCheckedChange={field.onChange} />
          </Field>
        )} />
      </FieldGroup>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>{t("common.cancel")}</Button>
        <Button type="submit" disabled={isPending}>
          {initialData ? t("stickers.form.submit_update") : t("stickers.form.submit_create")}
        </Button>
      </div>
    </form>
  );
}
