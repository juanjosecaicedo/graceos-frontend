"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { WordSearchWorldStatus } from "../../types";

export function WorldStatusBadge({ status }: { status: WordSearchWorldStatus }) {
  const { t } = useTranslation();

  return (
    <Badge variant={status === "published" ? "default" : "secondary"}>
      {t(`word_search.status.${status}`)}
    </Badge>
  );
}
