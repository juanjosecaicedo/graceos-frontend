"use client"

import { useState } from "react"
import { CheckSquare, UserCheck, Users, Vote } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/context/i18n-context"
import { useCompetitionCandidates } from "../../../hooks/useCompetitionDetailQueries"
import type { GroupCompetitionResource } from "../../../types"
import { formatDay } from "../competition-dates"
import { CompetitionCandidatesTable } from "./competition-candidates-table"

export function CompetitionCandidatesTab({ competition }: { competition: GroupCompetitionResource }) {
  const { t, locale } = useTranslation()
  const { id, attributes: c } = competition
  const [unitId, setUnitId] = useState<number | null>(null)
  const { data, isLoading } = useCompetitionCandidates(id, unitId)
  const k = (key: string, params?: Record<string, string | number>) =>
    t(`daily_challenges.competitions.candidates.${key}`, params)

  if (isLoading || !data) return <Skeleton className="h-72 w-full rounded-xl" />

  const { units, totals, candidates } = data.data
  const current = units.find((u) => u.id === (unitId ?? data.data.unit_id))
  const notice =
    c.stage === "voting"
      ? k("voting_notice", {
          date: formatDay(c.voting_end_on, locale, { weekday: "short", day: "numeric", month: "long" }),
        })
      : c.elected_at
        ? k("elected_notice")
        : k("applications_notice")

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Select value={current ? String(current.id) : undefined} onValueChange={(v) => setUnitId(Number(v))}>
          <SelectTrigger className="w-64" aria-label={k(`unit_${c.scope}`)}>
            <SelectValue placeholder={k(`unit_${c.scope}`)} />
          </SelectTrigger>
          <SelectContent>
            {units.map((u) => (
              <SelectItem key={u.id} value={String(u.id)}>
                {`${u.name} · ${k("unit_count", { count: u.candidates_count })}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-sm text-muted-foreground">{notice}</p>
      </div>
      <StatCardsGrid skeletonCount={4}>
        <StatCard icon={Users} label={k("kpis.candidates")} value={totals.candidates} />
        <StatCard icon={UserCheck} label={k("kpis.voters")} value={`${totals.voters} / ${totals.members}`} />
        <StatCard icon={Vote} label={k("kpis.votes")} value={totals.votes} />
        <StatCard icon={CheckSquare} label={k("kpis.seats")} value={c.seats * units.length} />
      </StatCardsGrid>
      <CompetitionCandidatesTable
        competitionId={id}
        candidates={candidates}
        canManage={c.can_manage && c.stage !== "finished"}
      />
      <p className="text-xs text-muted-foreground">{k("remove_hint", { count: c.seats })}</p>
    </div>
  )
}
