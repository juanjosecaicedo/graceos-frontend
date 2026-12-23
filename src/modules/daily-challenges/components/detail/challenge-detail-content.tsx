"use client"

import Link from "next/link"
import { Award, CheckCircle2, MessageSquare, Users } from "lucide-react"
import { usePermissions } from "@/components/auth/permission-guard"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"
import { useDailyChallenge, useDailyChallengeStats } from "../../hooks/useDailyChallengesQueries"
import { ChallengeLeaderboard } from "../leaderboard/challenge-leaderboard"
import { ChallengeOptionDistribution } from "./challenge-option-distribution"
import { ChallengePassageCard } from "./challenge-passage-card"

export function ChallengeDetailContent({ id }: { id: string }) {
  const { t, locale } = useTranslation()
  const permissions = usePermissions()
  const canSeeStats = permissions.hasPermission(PERMISSIONS.DAILY_CHALLENGES.STATS)
  const { data, isLoading } = useDailyChallenge(id)
  const { data: statsData } = useDailyChallengeStats(id, canSeeStats)

  if (isLoading) return <Skeleton className="h-96 w-full rounded-xl" />
  if (!data) return <p className="py-8 text-center text-sm text-muted-foreground">{t("daily_challenges.detail.not_found")}</p>

  const a = data.data.attributes
  const today = new Date().toLocaleDateString("en-CA")
  const stats = statsData?.data
  const percent = (v: number | null | undefined) => (v === null || v === undefined ? "—" : `${v}%`)

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary">
              {a.is_global ? t("daily_challenges.scope.global") : a.church_name ?? t("daily_challenges.scope.church")}
            </Badge>
            <Badge variant="outline">{t(`daily_challenges.type.${a.type ?? "choice"}`)}</Badge>
            <Badge variant="outline">{t(`daily_challenges.difficulty.${a.difficulty}`)}</Badge>
            <Badge variant={a.status === "published" ? "default" : "outline"}>{t(`daily_challenges.status.${a.status}`)}</Badge>
          </div>
          <h2 className="text-xl font-semibold tracking-tight">{a.question}</h2>
          <p className="text-sm text-muted-foreground">
            {new Date(`${a.challenge_date}T12:00:00`).toLocaleDateString(locale, { dateStyle: "full" })}
            {" · "}{t("daily_challenges.columns.position", { position: a.position })}
            {a.formatted_reference && ` · ${a.formatted_reference}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {permissions.hasPermission(PERMISSIONS.DAILY_CHALLENGES.CREATE) && a.challenge_date >= today && (
            <Button variant="outline" asChild>
              <Link href={`/${locale}/daily-challenges/create?date=${a.challenge_date}`}>{t("daily_challenges.detail.add_same_day")}</Link>
            </Button>
          )}
          {permissions.hasPermission(PERMISSIONS.DAILY_CHALLENGES.EDIT) && (
            <Button variant="outline" asChild>
              <Link href={`/${locale}/daily-challenges/${id}/edit`}>{t("daily_challenges.detail.edit")}</Link>
            </Button>
          )}
        </div>
      </div>

      {canSeeStats && (
        <StatCardsGrid skeletonCount={4}>
          <StatCard icon={MessageSquare} label={t("daily_challenges.detail.answers")} value={stats?.answers_count ?? a.answers_count ?? 0} />
          <StatCard icon={Users} label={t("daily_challenges.detail.participation")} value={percent(stats?.participation_rate)} />
          <StatCard icon={CheckCircle2} label={t("daily_challenges.detail.accuracy")} value={percent(stats?.accuracy)} />
          <StatCard icon={Award} label={t("daily_challenges.detail.points")} value={stats?.points_awarded ?? "—"} />
        </StatCardsGrid>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {a.type === "passage"
          ? <ChallengePassageCard challenge={a} stats={stats} />
          : stats && <ChallengeOptionDistribution stats={stats} />}
        {canSeeStats && <ChallengeLeaderboard churchId={a.church_id ?? undefined} />}
      </div>
    </div>
  )
}
