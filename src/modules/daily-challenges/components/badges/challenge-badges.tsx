"use client";

import { usePermissions } from "@/components/auth/permission-guard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useChallengeGameMutations } from "../../hooks/useChallengeGameMutations";
import { useChallengeBadges } from "../../hooks/useChallengeGameQueries";
import { useDailyChallengeSettings } from "../../hooks/useDailyChallengeSettings";
import { BadgeAdminCard } from "./badge-admin-card";

/** Badges members earn by levels; hidden ones keep the levels already earned. */
export function ChallengeBadges() {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const { data, isLoading } = useChallengeBadges();
  const { settings } = useDailyChallengeSettings();
  const { toggleBadge } = useChallengeGameMutations();
  const divisionNames = settings.daily_challenge_league_divisions.split(",").map((n) => n.trim());
  const canEdit = hasPermission(PERMISSIONS.DAILY_CHALLENGES.EDIT);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted-foreground">{t("daily_challenges.game.badges.description")}</p>
      {data && !data.meta.badges_enabled && (
        <Alert>
          <AlertDescription>{t("daily_challenges.game.badges.all_disabled")}</AlertDescription>
        </Alert>
      )}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)
          : data?.data.map((badge) => (
              <BadgeAdminCard
                key={badge.badge}
                badge={badge}
                divisionNames={divisionNames}
                canEdit={canEdit}
                onToggle={(enabled) => toggleBadge.mutate({ badge: badge.badge, enabled })}
              />
            ))}
      </div>
    </div>
  );
}
