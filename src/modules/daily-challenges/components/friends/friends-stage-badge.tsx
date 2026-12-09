"use client";

import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { FriendChallengeStage } from "../../types";

const TONE: Record<FriendChallengeStage, string> = {
  pending: "bg-sky-100 text-sky-900 dark:bg-sky-500/15 dark:text-sky-300",
  lobby: "bg-amber-100 text-amber-900 dark:bg-amber-500/15 dark:text-amber-300",
  active: "bg-green-100 text-green-900 dark:bg-green-500/15 dark:text-green-300",
  finished: "bg-muted text-muted-foreground",
  cancelled: "bg-red-100 text-red-900 dark:bg-red-500/15 dark:text-red-300",
};

/** Waiting for approval, forming teams, running, finished or cancelled. */
export function FriendsStageBadge({ stage }: { stage: FriendChallengeStage }) {
  const { t } = useTranslation();

  return (
    <Badge variant="outline" className={cn("rounded-full border-transparent", TONE[stage])}>
      {t(`daily_challenges.friends.stage.${stage}`)}
    </Badge>
  );
}
