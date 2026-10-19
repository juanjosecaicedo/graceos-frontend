"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Users, UserCheck, UserX, Sparkles } from "lucide-react"
import { useMemberStats } from "@/modules/members/hooks/useMembersQueries"
import { Skeleton } from "@/components/ui/skeleton"
import { useTranslation } from "@/context/i18n-context"

interface MemberStatsCardsProps {
  churchId?: number
}

export const MemberStatsCards = ({ churchId }: MemberStatsCardsProps) => {
  const { data, isLoading } = useMemberStats({ churchId })
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-border/80 shadow-2xs">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="size-9 rounded-xl" />
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <Skeleton className="h-8 w-20 rounded-md" />
              <Skeleton className="h-1.5 w-full rounded-full" />
              <Skeleton className="h-3 w-32 rounded-md" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const stats = data?.data
  const total = stats?.total_members || 0
  const active = stats?.active_members || 0
  const inactive = stats?.inactive_members || 0
  const newBelievers = stats?.new_believers || 0

  const activePct = total > 0 ? Math.round((active / total) * 100) : 0
  const inactivePct = total > 0 ? Math.round((inactive / total) * 100) : 0
  const newBelieversPct = total > 0 ? Math.round((newBelievers / total) * 100) : 0

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {/* Card 1: Total Miembros */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-primary/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("members.stats.total")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
            <Users className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">{total}</span>
            <Badge variant="outline" className="text-[11px] font-medium bg-primary/5 text-primary border-primary/20">
              100%
            </Badge>
          </div>
          <Progress value={100} className="h-1.5" />
          <p className="text-xs text-muted-foreground">{t("members.stats.total_desc")}</p>
        </CardContent>
      </Card>

      {/* Card 2: Miembros Activos */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-emerald-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("members.stats.active")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <UserCheck className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">{active}</span>
            <Badge variant="outline" className="text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25">
              {activePct}%
            </Badge>
          </div>
          <Progress value={activePct} className="h-1.5" indicatorClassName="bg-emerald-500" />
          <p className="text-xs text-muted-foreground">
            {t("members.stats.active_desc", { percentage: activePct })}
          </p>
        </CardContent>
      </Card>

      {/* Card 3: Miembros Inactivos */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-amber-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("members.stats.inactive") || "Inactivos"}
          </CardTitle>
          <div className="size-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 flex items-center justify-center shrink-0">
            <UserX className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">{inactive}</span>
            <Badge variant="outline" className="text-[11px] font-medium bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25">
              {inactivePct}%
            </Badge>
          </div>
          <Progress value={inactivePct} className="h-1.5" indicatorClassName="bg-amber-500" />
          <p className="text-xs text-muted-foreground">{t("members.stats.inactive_desc") || "Miembros en estado inactivo"}</p>
        </CardContent>
      </Card>

      {/* Card 4: Nuevos Creyentes */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-purple-500/30 transition-all duration-200">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {t("members.stats.new_believers")}
          </CardTitle>
          <div className="size-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20 flex items-center justify-center shrink-0">
            <Sparkles className="size-4" />
          </div>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="text-3xl font-extrabold tracking-tight text-foreground">{newBelievers}</span>
            <Badge variant="outline" className="text-[11px] font-medium bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/25">
              {newBelieversPct}%
            </Badge>
          </div>
          <Progress value={newBelieversPct} className="h-1.5" indicatorClassName="bg-purple-500" />
          <p className="text-xs text-muted-foreground">{t("members.stats.new_believers_desc")}</p>
        </CardContent>
      </Card>
    </div>
  )
}
