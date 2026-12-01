"use client";

import { Controller, type Path, useFormContext } from "react-hook-form";
import { Share2, Video } from "lucide-react";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import type { ChurchConfigFormValues } from "@/modules/churches/validations/churcheValidation";
import { useTranslation } from "@/context/i18n-context";
import { FacebookIcon, InstagramIcon, YoutubeIcon } from "./SocialIcons";

export function GeneralSocialLinksSection() {
  const form = useFormContext<ChurchConfigFormValues>();
  const { t } = useTranslation();

  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-4 shadow-2xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Share2 className="size-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground">{t("churches.config.social.title")}</h4>
            <p className="text-xs text-muted-foreground">{t("churches.config.social.desc")}</p>
          </div>
        </div>
      </div>

      <Separator />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Controller
          control={form.control}
          name={"general.facebook_url" as Path<ChurchConfigFormValues>}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <FacebookIcon className="size-3.5 text-blue-600 dark:text-blue-400" />
                {t("churches.config.social.facebook")}
              </FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} type="url" placeholder="https://facebook.com/iglesia" {...field} value={(field.value as string) ?? ""} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name={"general.instagram_url" as Path<ChurchConfigFormValues>}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <InstagramIcon className="size-3.5 text-pink-600 dark:text-pink-400" />
                {t("churches.config.social.instagram")}
              </FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} type="url" placeholder="https://instagram.com/iglesia" {...field} value={(field.value as string) ?? ""} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name={"general.tiktok_url" as Path<ChurchConfigFormValues>}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Video className="size-3.5 text-slate-800 dark:text-slate-200" />
                {t("churches.config.social.tiktok")}
              </FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} type="url" placeholder="https://tiktok.com/@iglesia" {...field} value={(field.value as string) ?? ""} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        <Controller
          control={form.control}
          name={"general.youtube_url" as Path<ChurchConfigFormValues>}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor={field.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <YoutubeIcon className="size-3.5 text-red-600 dark:text-red-400" />
                {t("churches.config.social.youtube")}
              </FieldLabel>
              <Input id={field.name} aria-invalid={fieldState.invalid} type="url" placeholder="https://youtube.com/c/iglesia" {...field} value={(field.value as string) ?? ""} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </div>
    </div>
  );
}
