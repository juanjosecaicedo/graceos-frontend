"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { CompetitionStatus } from "../../types";

const VARIANT = { active: "default", scheduled: "secondary", finished: "outline" } as const;

export function CompetitionStatusBadge({ status }: { status: CompetitionStatus }) {
  const { t } = useTranslation();

  return <Badge variant={VARIANT[status]}>{t(`daily_challenges.competitions.status.${status}`)}</Badge>;
}
