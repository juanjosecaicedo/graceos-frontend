"use client";

import { useState } from "react";
import Image from "next/image";
import { useQueryClient } from "@tanstack/react-query";
import { Controller, type UseFormReturn, useWatch } from "react-hook-form";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { type Base64File, FileDropzone } from "@/components/form/file-dropzone";
import { useTranslation } from "@/context/i18n-context";
import { useSettings } from "@/context/settings-context";
import { settingsKeys } from "../../types/settings-keys";
import type { ChurchSettingsFormData } from "../../validations";

export function ChurchSettingsBrandingSection({ form }: { form: UseFormReturn<ChurchSettingsFormData> }) {
  const { t } = useTranslation();
  const { refreshSettings } = useSettings();
  const queryClient = useQueryClient();
  const [isUpdatingLogo, setIsUpdatingLogo] = useState(false);

  const appLogo = useWatch({ control: form.control, name: "app_logo" });
  const appName = useWatch({ control: form.control, name: "app_name" });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsUpdatingLogo(true);
    try {
      const formData = new FormData();
      formData.append("logo", file);

      const response = await fetch("/api/settings/logo", {
        method: "POST",
        body: formData,
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.message || t("common.unknown_error"));
      }

      const logoUrl = payload?.data?.url ?? "";
      form.setValue("app_logo", logoUrl, { shouldDirty: false });
      await queryClient.invalidateQueries({ queryKey: settingsKeys.church() });
      await refreshSettings();

      toast.success(t("settings.messages.save_success"), {
        description: t("settings.messages.church_updated"),
      });
    } catch (error) {
      toast.error(t("settings.messages.save_error"), {
        description: error instanceof Error ? error.message : t("common.unknown_error"),
      });
    } finally {
      setIsUpdatingLogo(false);
    }
  };

  const handleDeleteLogo = async () => {
    setIsUpdatingLogo(true);
    try {
      const response = await fetch("/api/settings/logo", {
        method: "DELETE",
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.message || t("common.unknown_error"));
      }

      form.setValue("app_logo", "", { shouldDirty: false });
      await queryClient.invalidateQueries({ queryKey: settingsKeys.church() });
      await refreshSettings();

      toast.success(t("settings.messages.save_success"), {
        description: t("settings.messages.church_updated"),
      });
    } catch (error) {
      toast.error(t("settings.messages.save_error"), {
        description: error instanceof Error ? error.message : t("common.unknown_error"),
      });
    } finally {
      setIsUpdatingLogo(false);
    }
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
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="cursor-pointer"
              disabled={isUpdatingLogo}
              onClick={() => document.getElementById("logo-upload")?.click()}
            >
              {isUpdatingLogo && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("settings.church.upload_button")}
            </Button>
            {appLogo && (
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="h-9 w-9 text-destructive hover:bg-destructive/10"
                disabled={isUpdatingLogo}
                onClick={handleDeleteLogo}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
            <input
              id="logo-upload"
              type="file"
              className="sr-only"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleFileChange}
            />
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
