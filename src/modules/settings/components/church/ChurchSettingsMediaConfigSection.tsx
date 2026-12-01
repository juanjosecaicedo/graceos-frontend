"use client";

import { Controller, type Control } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { FolderSelector } from "@/modules/storage-manager/components/folder-selector";
import { ColorPicker } from "../color-picker";
import { useTranslation } from "@/context/i18n-context";
import type { ChurchSettingsFormData } from "../../validations";

export function ChurchSettingsMediaConfigSection({ control }: { control: Control<ChurchSettingsFormData> }) {
  const { t } = useTranslation();

  return (
    <>
      <Controller
        control={control}
        name="media_gallery_folder"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("settings.church.media_folder_label")}</FieldLabel>
            <FolderSelector
              value={field.value ? field.value.toString() : ""}
              onValueChange={(value) => field.onChange(value ? parseInt(value) : null)}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />

      <Separator />

      <Controller
        control={control}
        name="app_primary_color"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("settings.church.primary_color_label")}</FieldLabel>
            <p className="text-sm text-muted-foreground mb-3">{t("settings.church.primary_color_description")}</p>
            <ColorPicker value={field.value ?? "#008236"} onChange={field.onChange} />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </>
  );
}
