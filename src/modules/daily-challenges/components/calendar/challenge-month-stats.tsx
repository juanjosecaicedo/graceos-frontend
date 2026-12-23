"use client"

import { AlertCircle, CalendarCheck, Target, Users } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import type { CalendarMeta } from "../../types"

interface Props {
  meta?: CalendarMeta
  isLoading: boolean
}

export function ChallengeMonthStats({ meta, isLoading }: Props) {
  const { t } = useTranslation()
  const missing = meta?.days_without_questions.length ?? 0
  const percent = (value: number | null) => (value === null ? "—" : `${value}%`)

  return (
    <StatCardsGrid isLoading={isLoading || !meta} skeletonCount={4}>
      <StatCard
        icon={CalendarCheck}
        label={t("daily_challenges.stats.days_with")}
        value={meta ? `${meta.days_with_questions} / ${meta.days_in_month}` : "—"}
        note={meta ? t("daily_challenges.stats.questions_scheduled", { count: meta.total_questions }) : undefined}
      />
      <StatCard
        icon={AlertCircle}
        label={t("daily_challenges.stats.days_without")}
        value={missing}
        tone={missing > 0 ? "negative" : "default"}
        note={
          missing > 0
            ? t("daily_challenges.stats.days_without_hint")
            : t("daily_challenges.stats.month_complete")
        }
      />
      <StatCard
        icon={Users}
        label={t("daily_challenges.stats.participation")}
        value={meta ? percent(meta.participation_rate) : "—"}
        note={meta ? t("daily_challenges.stats.participation_hint", { count: meta.active_members }) : undefined}
      />
      <StatCard
        icon={Target}
        label={t("daily_challenges.stats.accuracy")}
        value={meta ? percent(meta.accuracy) : "—"}
        note={meta ? t("daily_challenges.stats.answers_count", { count: meta.answers_count }) : undefined}
      />
    </StatCardsGrid>
  )
}
