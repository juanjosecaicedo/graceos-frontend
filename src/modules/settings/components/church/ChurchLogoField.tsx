"use client";

import { useRef } from "react";
import Image from "next/image";
import { useWatch, type UseFormReturn } from "react-hook-form";
import { Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useTranslation } from "@/context/i18n-context";
import { useChurchLogo } from "../../hooks/useChurchLogo";
import type { ChurchSettingsFormData } from "../../validations";

export function ChurchLogoField({ form }: { form: UseFormReturn<ChurchSettingsFormData> }) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const { busy, upload, remove } = useChurchLogo(form);
  const logo = useWatch({ control: form.control, name: "app_logo" });
  const name = useWatch({ control: form.control, name: "app_name" });

  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border bg-muted">
        {logo ? (
          <Image src={logo} alt={t("settings.church.logo_title")} width={80} height={80} unoptimized className="size-full object-cover" />
        ) : (
          <span className="text-2xl font-bold text-muted-foreground">{name?.[0]?.toUpperCase() || "—"}</span>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? <Spinner data-icon="inline-start" /> : <Upload data-icon="inline-start" />}
            {logo ? t("settings.church.change_logo") : t("settings.church.upload_button")}
          </Button>
          {logo && (
            <Button type="button" variant="ghost" size="sm" className="text-destructive" disabled={busy} onClick={remove}>
              <Trash2 data-icon="inline-start" />{t("settings.church.remove_logo")}
            </Button>
          )}
        </div>
        <p className="text-xs text-muted-foreground">{t("settings.church.logo_hint")}</p>
        <input
          ref={input}
          type="file"
          className="sr-only"
          aria-label={t("settings.church.upload_button")}
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) upload(file);
          }}
        />
      </div>
    </div>
  );
}
