"use client";

import { Controller, type Control } from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { type Base64File, FileDropzone } from "@/components/form/file-dropzone";
import { FolderSelector } from "@/modules/storage-manager/components/folder-selector";
import { useTranslation } from "@/context/i18n-context";
import type { ChurchSettingsFormData } from "../../validations";
import { SettingsCard } from "../layout/settings-card";

export function ChurchMediaCard({ control }: { control: Control<ChurchSettingsFormData> }) {
  const { t } = useTranslation();

  return (
    <SettingsCard title={t("settings.church.media_title")} description={t("settings.church.media_description")}>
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
      <Controller
        control={control}
        name="app_banner"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("settings.church.banner_label")}</FieldLabel>
            <FileDropzone
              label={t("settings.church.banner_placeholder")}
              accept="image/png,image/jpeg"
              maxSizeMB={100}
              value={field.value ?? ""}
              onFileSelect={(file: Base64File | null) => field.onChange(file ? file.base64 : "")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </SettingsCard>
  );
}
