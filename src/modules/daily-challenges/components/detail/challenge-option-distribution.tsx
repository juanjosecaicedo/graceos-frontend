"use client";

import { AlertTriangle, Check } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeStats } from "../../types";

/** A wrong option this popular usually means the question reads ambiguously. */
const AMBIGUOUS_SHARE = 30;

export function ChallengeOptionDistribution({ stats }: { stats: DailyChallengeStats }) {
  const { t } = useTranslation();
  const suspicious = stats.answers_count >= 5
    ? stats.options.filter((o) => !o.is_correct).sort((a, b) => b.percentage - a.percentage)[0]
    : undefined;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">{t("daily_challenges.detail.distribution_title")}</CardTitle>
        <CardDescription>{t("daily_challenges.detail.distribution_description", { count: stats.answers_count })}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {stats.options.map((option) => (
          <div key={option.id} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-3 text-sm">
              <span className={option.is_correct ? "flex items-center gap-1.5 font-semibold text-primary" : "text-foreground"}>
                {option.letter} · {option.text}
                {option.is_correct && <Check className="size-4" aria-label={t("daily_challenges.detail.correct")} />}
              </span>
              <span className="font-semibold tabular-nums">{option.percentage}%</span>
            </div>
            <Progress value={option.percentage} aria-label={`${option.letter} ${option.percentage}%`} />
          </div>
        ))}
        {suspicious && suspicious.percentage >= AMBIGUOUS_SHARE && (
          <Alert>
            <AlertTriangle />
            <AlertDescription>
              {t("daily_challenges.detail.ambiguous_warning", { option: suspicious.text, percentage: suspicious.percentage })}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
