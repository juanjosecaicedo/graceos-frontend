"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, UserCheck, Briefcase, Heart } from "lucide-react"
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
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-[100px]" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-[60px] mb-1" />
              <Skeleton className="h-3 w-[120px]" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const stats = data?.data

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("members.stats.total")}</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats?.total_members || 0}</div>
          <p className="text-xs text-muted-foreground">{t("members.stats.total_desc")}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("members.stats.active") || "Activos"}</CardTitle>
          <Heart className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats?.active_members || 0}</div>
          {stats?.active_members && stats?.total_members ? (
            <p className="text-xs text-muted-foreground">
              {t("members.stats.baptized_desc", { percentage: ((stats.active_members / stats.total_members) * 100).toFixed(0) || 0 })}
            </p>
          ) : null}
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("members.stats.employees")}</CardTitle>
          <Briefcase className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats?.total_employees || 0}</div>
          <p className="text-xs text-muted-foreground">{t("members.stats.employees_desc")}</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">{t("members.stats.new_believers")}</CardTitle>
          <UserCheck className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats?.new_believers || 0}</div>
          <p className="text-xs text-muted-foreground">{t("members.stats.new_believers_desc")}</p>
        </CardContent>
      </Card>
    </div>
  )
}
