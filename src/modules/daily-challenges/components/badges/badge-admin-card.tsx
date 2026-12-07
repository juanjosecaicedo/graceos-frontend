"use client";

import { Award } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { ChallengeBadge } from "../../types";

const ROMAN = ["I", "II", "III", "IV", "V"];

interface Props {
  badge: ChallengeBadge;
  divisionNames: string[];
  canEdit: boolean;
  onToggle: (enabled: boolean) => void;
}

/** A badge with its levels, how many members hold it and its switch. */
export function BadgeAdminCard({ badge, divisionNames, canEdit, onToggle }: Props) {
  const { t } = useTranslation();
  const levelLabel = (threshold: number) =>
    badge.badge === "league" ? divisionNames[threshold - 1] ?? String(threshold) : String(threshold);

  return (
    <Card className={badge.enabled ? undefined : "opacity-70"}>
      <CardContent className="flex flex-col gap-3">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-muted">
            <Award className="size-5" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="font-semibold">{badge.name}</span>
            <span className="text-sm text-muted-foreground">{badge.metric}</span>
          </div>
          <Switch
            checked={badge.enabled}
            disabled={!canEdit}
            aria-label={t("daily_challenges.game.badges.toggle", { name: badge.name })}
            onCheckedChange={onToggle}
          />
        </div>
        <ul className="flex flex-wrap gap-1.5" aria-label={t("daily_challenges.game.badges.levels")}>
          {badge.thresholds.map((threshold, i) => (
            <li key={threshold} className="rounded-md bg-muted px-2 py-0.5 text-xs">
              {`${ROMAN[i]} · ${levelLabel(threshold)}`}
              <span className="ml-1 text-muted-foreground tabular-nums">({badge.holders_by_level[i] ?? 0})</span>
            </li>
          ))}
        </ul>
        <span className="text-sm text-muted-foreground">
          {t("daily_challenges.game.badges.holders", { count: badge.holders })}
        </span>
      </CardContent>
    </Card>
  );
}
