"use client";

import { useTranslation } from "@/context/i18n-context";

export function SettingsPanelLoading() {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-center rounded-xl border bg-card py-16">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-3" />
        <p className="text-sm text-muted-foreground">
          {t("settings.loading_config")}
        </p>
      </div>
    </div>
  );
}
