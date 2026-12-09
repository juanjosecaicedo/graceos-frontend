"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { CompetitionStage } from "../../types";

const TONE: Record<CompetitionStage, string> = {
  draft: "border-border bg-background text-muted-foreground",
  applications: "border-transparent bg-muted text-foreground",
  voting: "border-transparent bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300",
  scheduled: "border-transparent bg-muted text-muted-foreground",
  active: "border-transparent bg-green-100 text-green-900 dark:bg-green-500/15 dark:text-green-300",
  finished: "border-transparent bg-muted text-muted-foreground",
};

/** Where a competition is: draft, applications, voting, scheduled, running or finished. */
export function CompetitionStageBadge({ stage, className }: { stage: CompetitionStage; className?: string }) {
  const { t } = useTranslation();

  return <Badge variant="outline" className={cn("rounded-full", TONE[stage], className)}>{t(`daily_challenges.competitions.stage.${stage}`)}</Badge>;
}
