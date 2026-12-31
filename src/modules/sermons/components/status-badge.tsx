"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";

export function StatusBadge({ isPublished }: { isPublished: boolean }) {
  const { t } = useTranslation();
  if (!isPublished) return <Badge variant="secondary" className="rounded-md">{t("sermons.status.draft")}</Badge>;
  return <Badge className="rounded-md bg-primary/15 text-foreground dark:bg-primary/40">{t("sermons.status.published")}</Badge>;
}
