"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Users, UserCheck, BookOpen } from "lucide-react"
import { usePastors } from "@/modules/pastors/hooks/usePastorsQueries"
import { useTranslation } from "@/context/i18n-context"

export function PastorStatsCards() {
  const { t } = useTranslation()
  const { data, isLoading } = usePastors({ page: 1, perPage: 1 })
  const meta = data?.meta

  const stats = [
    {
      label: t("pastors.stats.total_pastors"),
      value: meta?.total_pastors ?? 0,
      icon: <BookOpen className="h-5 w-5 text-primary" />,
      color: "bg-primary/10",
    },
    {
      label: t("pastors.stats.active"),
      value: meta?.active_pastors ?? 0,
      icon: <UserCheck className="h-5 w-5 text-emerald-600" />,
      color: "bg-emerald-50",
    },
    {
      label: t("pastors.stats.total_list"),
      value: meta?.total ?? 0,
      icon: <Users className="h-5 w-5 text-blue-600" />,
      color: "bg-blue-50",
    },
  ]

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="pt-6">
              <Skeleton className="h-8 w-16 mb-1" />
              <Skeleton className="h-4 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {stats.map((stat) => (
        <Card key={stat.label}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${stat.color}`}>{stat.icon}</div>
              <div>
                <p className="text-2xl font-bold">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
