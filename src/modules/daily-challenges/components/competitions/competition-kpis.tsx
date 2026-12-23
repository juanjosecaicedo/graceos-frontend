"use client"

import { HelpCircle, Trophy, Users, Vote } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import type { GroupCompetitionResource } from "../../types"
import { expectedQuestions, formatDay, unitsCount } from "./competition-dates"

export function CompetitionKpis({ competitions }: { competitions: GroupCompetitionResource[] }) {
  const { t, locale } = useTranslation()
  const list = competitions.map((c) => c.attributes)
  const active = list.filter((c) => c.stage === "active")
  const electing = list.filter((c) => c.stage === "applications" || c.stage === "voting")
  const voting = electing.find((c) => c.stage === "voting")
  const withSeats = list.filter((c) => c.has_representatives && c.stage !== "draft" && c.stage !== "finished")
  const pending = list.filter((c) => c.has_representatives && c.stage !== "finished" && c.stage !== "active")
  const ready = pending.reduce((sum, c) => sum + (c.questions_count ?? 0), 0)
  const needed = pending.reduce((sum, c) => sum + expectedQuestions(c), 0)
  const names = (items: typeof list) => items.map((c) => c.name).join(", ") || "—"

  return (
    <StatCardsGrid skeletonCount={4}>
      <StatCard
        icon={Trophy}
        label={t("daily_challenges.competitions.kpis.active")}
        value={active.length}
        note={names(active)}
      />
      <StatCard
        icon={Vote}
        label={t("daily_challenges.competitions.kpis.electing")}
        value={electing.length}
        note={names(electing)}
      />
      <StatCard
        icon={Users}
        label={t("daily_challenges.competitions.kpis.seats")}
        value={t("daily_challenges.competitions.kpis.of", {
          done: withSeats.reduce((sum, c) => sum + (c.elected_count ?? 0), 0),
          total: withSeats.reduce((sum, c) => sum + c.seats * unitsCount(c), 0),
        })}
        note={
          voting
            ? t("daily_challenges.competitions.kpis.voting_closes", {
                date: formatDay(voting.voting_end_on, locale),
              })
            : "—"
        }
      />
      <StatCard
        icon={HelpCircle}
        label={t("daily_challenges.competitions.kpis.questions")}
        value={t("daily_challenges.competitions.kpis.of", { done: ready, total: needed })}
        note={
          needed > ready
            ? t("daily_challenges.competitions.kpis.missing", { count: needed - ready })
            : "—"
        }
      />
    </StatCardsGrid>
  )
}
