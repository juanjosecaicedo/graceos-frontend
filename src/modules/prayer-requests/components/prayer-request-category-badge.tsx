"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { PrayerRequestCategory } from "../types";

export function PrayerRequestCategoryBadge({ category }: { category?: PrayerRequestCategory | null }) {
  const { t } = useTranslation();
  if (!category) return null;

  return (
    <Badge variant="outline" className="font-normal">
      {t(`prayer_requests.category.${category}`)}
    </Badge>
  );
}
