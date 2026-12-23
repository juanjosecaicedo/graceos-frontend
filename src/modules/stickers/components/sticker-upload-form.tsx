"use client";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { useTranslation } from "@/context/i18n-context";
import { STICKER_TYPES, StickerFormValues, createStickerSchema } from "../validations";

interface Props {
  isPending: boolean;
  onSubmit: (data: StickerFormValues) => Promise<void>;
}

/** Sube un sticker a la vez: su imagen y el nombre que se lee en voz alta. */
export function StickerUploadForm({ isPending, onSubmit }: Props) {
  const { t } = useTranslation();
  const form = useForm<StickerFormValues>({
    resolver: zodResolver(createStickerSchema(t)),
    defaultValues: { name: "" },
  });

  const submit = form.handleSubmit(async (values) => {
    await onSubmit(values);
    form.reset({ name: "" });
  });

  return (
    <form onSubmit={submit} className="space-y-4">
      <FieldGroup className="grid gap-4 md:grid-cols-2">
        <Controller control={form.control} name="image" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor="sticker-image">{t("stickers.upload.image_label")} *</FieldLabel>
            <Input
              id="sticker-image"
              key={field.value ? "with-file" : "empty"}
              type="file"
              accept={STICKER_TYPES.join(",")}
              onChange={(e) => field.onChange(e.target.files?.[0])}
            />
            <FieldDescription>{t("stickers.upload.image_help")}</FieldDescription>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
        <Controller control={form.control} name="name" render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("stickers.upload.name_label")} *</FieldLabel>
            <Input id={field.name} {...field} placeholder={t("stickers.upload.name_placeholder")} />
            <FieldDescription>{t("stickers.upload.name_help")}</FieldDescription>
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )} />
      </FieldGroup>
      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          <PlusIcon aria-hidden="true" />
          {t("stickers.upload.submit")}
        </Button>
      </div>
    </form>
  );
}
