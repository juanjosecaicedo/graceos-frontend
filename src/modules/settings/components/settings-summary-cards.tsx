"use client";

import { useTranslation } from "@/context/i18n-context";

interface SettingsSummaryCardsProps {
  churchName: string | undefined;
  language: string | undefined;
  timezone: string | undefined;
}

function SummaryCard({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className="flex flex-col rounded-xl border bg-card p-4 shadow-xs transition-all hover:shadow-md">
      <span className="text-xs font-medium text-muted-foreground uppercase">
        {label}
      </span>
      <span className={className ?? "text-lg font-bold truncate mt-1"}>
        {value}
      </span>
    </div>
  );
}

export function SettingsSummaryCards({
  churchName,
  language,
  timezone,
}: SettingsSummaryCardsProps) {
  const { t } = useTranslation();

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <SummaryCard
        label={t("settings.stats.church")}
        value={churchName || t("settings.stats.loading")}
      />
      <SummaryCard label={t("settings.stats.plan")} value="Enterprise v1" />
      <SummaryCard
        label={t("settings.stats.language")}
        value={
          language === "es"
            ? t("settings.stats.spanish")
            : t("settings.stats.english")
        }
      />
      <SummaryCard
        label={t("settings.stats.timezone")}
        value={timezone ?? ""}
        className="text-sm font-bold mt-1.5 truncate"
      />
    </div>
  );
}
