"use client";

import Image from "next/image";
import { Controller, type UseFormReturn, useWatch } from "react-hook-form";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { type Base64File, FileDropzone } from "@/components/form/file-dropzone";
import { useTranslation } from "@/context/i18n-context";
import type { ChurchSettingsFormData } from "../../validations";

export function ChurchSettingsBrandingSection({ form }: { form: UseFormReturn<ChurchSettingsFormData> }) {
  const { t } = useTranslation();
  const appLogo = useWatch({ control: form.control, name: "app_logo" });
  const appName = useWatch({ control: form.control, name: "app_name" });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => form.setValue("app_logo", reader.result as string);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full bg-secondary overflow-hidden border-4 border-background shadow-xs">
          {appLogo ? (
            <Image src={appLogo} alt="Logo" width={128} height={128} unoptimized className="h-full w-full object-cover" />
          ) : (
            <div className="text-4xl font-bold text-muted-foreground">{appName?.[0]?.toUpperCase() || "CH"}</div>
          )}
        </div>
        <div className="space-y-3">
          <div>
            <h3 className="text-lg font-medium">{t("settings.church.logo_title")}</h3>
            <p className="text-sm text-muted-foreground">{t("settings.church.logo_description")}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" className="cursor-pointer" onClick={() => document.getElementById("logo-upload")?.click()}>
              {t("settings.church.upload_button")}
            </Button>
            {appLogo && (
              <Button type="button" variant="outline" size="icon" className="h-9 w-9 text-destructive hover:bg-destructive/10" onClick={() => form.setValue("app_logo", "")}>
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            <input id="logo-upload" type="file" className="sr-only" accept="image/png,image/jpeg" onChange={handleFileChange} />
          </div>
        </div>
      </div>

      <Controller
        control={form.control}
        name="app_banner"
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid}>
            <FieldLabel htmlFor={field.name}>{t("settings.church.banner_label")}</FieldLabel>
            <FileDropzone
              label={t("settings.church.banner_placeholder")} accept="image/png,image/jpeg" maxSizeMB={100}
              value={field.value ?? ""} onFileSelect={(file: Base64File | null) => field.onChange(file ? file.base64 : "")}
            />
            {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
          </Field>
        )}
      />
    </div>
  );
}
