"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";

export function VolunteeringDisabledBanner() {
  const { t } = useTranslation();

  return (
    <div className="flex items-start gap-3 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 dark:border-amber-800 dark:bg-amber-950/30">
      <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
      <div>
        <p className="font-medium text-amber-900 dark:text-amber-300">
          {t("volunteering.banner_disabled_title")}
        </p>
        <p className="text-sm text-amber-700 dark:text-amber-400">
          {t("volunteering.banner_disabled_description")}
        </p>
      </div>
    </div>
  );
}
