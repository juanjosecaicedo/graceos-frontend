"use client";

import React, { useTransition } from "react";
import Image from "next/image";
import { Controller, UseFormReturn } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Church, Trash2 } from "lucide-react";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Separator } from "@/components/ui/separator";
import { Base64File, FileDropzone } from "@/components/form/file-dropzone";
import { FolderSelector } from "@/modules/storage-manager/components/folder-selector";
import { ColorPicker } from "./color-picker";
import { useTranslation } from "@/context/i18n-context";
import { locales } from "@/config/i18n";
import { useRouter, usePathname } from "next/navigation";
import { ChurchSettingsFormData } from "../validations";

// Hoisted to module level — rerender-no-inline-components / rendering-hoist-jsx
const TIMEZONES = [
  { value: "UTC", label: "UTC (GMT+0)" },
  { value: "America/Bogota", label: "Colombia (GMT-5)" },
  { value: "America/Mexico_City", label: "México (GMT-6)" },
  { value: "America/Lima", label: "Perú (GMT-5)" },
  { value: "America/Buenos_Aires", label: "Argentina (GMT-3)" },
  { value: "America/Santiago", label: "Chile (GMT-3)" },
  { value: "America/Caracas", label: "Venezuela (GMT-4)" },
  { value: "America/Panama", label: "Panamá (GMT-5)" },
  { value: "America/Costa_Rica", label: "Costa Rica (GMT-6)" },
  { value: "America/Guatemala", label: "Guatemala (GMT-6)" },
  { value: "America/Tegucigalpa", label: "Honduras (GMT-6)" },
  { value: "America/Managua", label: "Nicaragua (GMT-6)" },
  { value: "America/El_Salvador", label: "El Salvador (GMT-6)" },
  { value: "America/New_York", label: "Nueva York (GMT-5)" },
  { value: "America/Chicago", label: "Chicago (GMT-6)" },
  { value: "America/Denver", label: "Denver (GMT-7)" },
  { value: "America/Los_Angeles", label: "Los Ángeles (GMT-8)" },
  { value: "Europe/Madrid", label: "Madrid (GMT+1)" },
  { value: "Europe/London", label: "Londres (GMT+0)" },
  { value: "Europe/Paris", label: "París (GMT+1)" },
  { value: "Europe/Rome", label: "Roma (GMT+1)" },
  { value: "Europe/Berlin", label: "Berlín (GMT+1)" },
  { value: "Asia/Tokyo", label: "Tokio (GMT+9)" },
  { value: "Asia/Seoul", label: "Seúl (GMT+9)" },
  { value: "Asia/Dubai", label: "Dubái (GMT+4)" },
  { value: "Asia/Manila", label: "Manila (GMT+8)" },
];

interface ChurchSettingsTabProps {
  form: UseFormReturn<ChurchSettingsFormData>;
  onSubmit: (data: ChurchSettingsFormData) => Promise<void>;
}

export function ChurchSettingsTab({ form, onSubmit }: ChurchSettingsTabProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();

  const [isPending, startTransition] = useTransition();

  const handleLanguageChange = (newLocale: string) => {
    startTransition(() => {
      // Replace the current locale in the path
      const pathParts = pathname.split("/");
      pathParts[1] = newLocale;
      const newPath = pathParts.join("/");

      form.setValue("system_language", newLocale);
      router.push(newPath);
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Church className="h-5 w-5" />
          <span>{t("settings.church.title")}</span>
        </CardTitle>
        <CardDescription>{t("settings.church.description")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FieldGroup className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Controller
                control={form.control}
                name="app_name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      {t("settings.church.name_label")}
                    </FieldLabel>
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder={t("settings.church.name_placeholder")}
                      {...field}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="app_email"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      {t("settings.church.email_label")}
                    </FieldLabel>
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      type="email"
                      placeholder={t("settings.church.email_placeholder")}
                      {...field}
                      value={field.value ?? ""}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <Controller
              control={form.control}
              name="app_address"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("settings.church.address_label")}
                  </FieldLabel>
                  <Textarea
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder={t("settings.church.address_placeholder")}
                    rows={3}
                    {...field}
                    value={field.value ?? ""}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <div className="grid gap-4 md:grid-cols-2">
              <Controller
                control={form.control}
                name="app_phone"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      {t("settings.church.phone_label")}
                    </FieldLabel>
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder={t("settings.church.phone_placeholder")}
                      {...field}
                      value={field.value ?? ""}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
              <Controller
                control={form.control}
                name="website_url"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      {t("settings.church.website_label")}
                    </FieldLabel>
                    <Input
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      placeholder={t("settings.church.website_placeholder")}
                      {...field}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-sm font-medium text-muted-foreground">
                {t("settings.church.social_links_title")}
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                <Controller
                  control={form.control}
                  name="facebook_url"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>
                        {t("settings.church.facebook_label")}
                      </FieldLabel>
                      <Input
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        placeholder={t("settings.church.facebook_placeholder")}
                        {...field}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="instagram_url"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>
                        {t("settings.church.instagram_label")}
                      </FieldLabel>
                      <Input
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        placeholder={t("settings.church.instagram_placeholder")}
                        {...field}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="tiktok_url"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>
                        {t("settings.church.tiktok_label")}
                      </FieldLabel>
                      <Input
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        placeholder={t("settings.church.tiktok_placeholder")}
                        {...field}
                        value={field.value ?? ""}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
                <Controller
                  control={form.control}
                  name="youtube_url"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor={field.name}>
                        {t("settings.church.youtube_label")}
                      </FieldLabel>
                      <Input
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                        placeholder={t("settings.church.youtube_placeholder")}
                        {...field}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Controller
                control={form.control}
                name="system_timezone"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      {t("settings.church.timezone_label")}
                    </FieldLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="max-h-[300px]">
                        {TIMEZONES.map(({ value, label }) => (
                          <SelectItem key={value} value={value}>
                            {label}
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
                control={form.control}
                name="system_language"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      {t("common.language")}
                    </FieldLabel>
                    <Select
                      onValueChange={handleLanguageChange}
                      value={field.value}
                      disabled={isPending}
                    >
                      <SelectTrigger
                        id={field.name}
                        aria-invalid={fieldState.invalid}
                      >
                        <SelectValue
                          placeholder={
                            isPending ? t("settings.stats.loading") : undefined
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {locales.map((loc) => (
                          <SelectItem key={loc} value={loc}>
                            {loc === "es"
                              ? t("settings.stats.spanish")
                              : t("settings.stats.english")}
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
            </div>

            <div className="space-y-6">
              <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
                <div className="relative flex h-32 w-32 shrink-0 items-center justify-center rounded-full bg-secondary overflow-hidden border-4 border-background shadow-xs">
                  {form.watch("app_logo") ? (
                    <Image
                      src={form.watch("app_logo") || ""}
                      alt="Logo"
                      width={128}
                      height={128}
                      unoptimized
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-4xl font-bold text-muted-foreground">
                      {form.watch("app_name")?.[0]?.toUpperCase() || "CH"}
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  <div>
                    <h3 className="text-lg font-medium">
                      {t("settings.church.logo_title")}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {t("settings.church.logo_description")}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="cursor-pointer"
                      onClick={() =>
                        document.getElementById("logo-upload")?.click()
                      }
                    >
                      {t("settings.church.upload_button")}
                    </Button>
                    {form.watch("app_logo") && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        className="h-9 w-9 text-destructive hover:bg-destructive/10"
                        onClick={() => form.setValue("app_logo", "")}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                    <input
                      id="logo-upload"
                      type="file"
                      className="sr-only"
                      accept="image/png,image/jpeg"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.readAsDataURL(file);
                          reader.onload = () => {
                            form.setValue("app_logo", reader.result as string);
                          };
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              <Controller
                control={form.control}
                name="app_banner"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor={field.name}>
                      {t("settings.church.banner_label")}
                    </FieldLabel>
                    <FileDropzone
                      label={t("settings.church.banner_placeholder")}
                      accept="image/png,image/jpeg"
                      maxSizeMB={100}
                      value={field.value ?? ""}
                      onFileSelect={(file: Base64File | null) => {
                        field.onChange(file ? file.base64 : "");
                      }}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </div>

            <Controller
              control={form.control}
              name="media_gallery_folder"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("settings.church.media_folder_label")}
                  </FieldLabel>
                  <FolderSelector
                    value={field.value ? field.value.toString() : ""}
                    onValueChange={(value) =>
                      field.onChange(value ? parseInt(value) : null)
                    }
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Separator />

            <Controller
              control={form.control}
              name="app_primary_color"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>
                    {t("settings.church.primary_color_label")}
                  </FieldLabel>
                  <p className="text-sm text-muted-foreground mb-3">
                    {t("settings.church.primary_color_description")}
                  </p>
                  <ColorPicker
                    value={field.value ?? "#008236"}
                    onChange={field.onChange}
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <Button type="submit" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting
              ? t("common.save") + "..."
              : t("common.save")}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
