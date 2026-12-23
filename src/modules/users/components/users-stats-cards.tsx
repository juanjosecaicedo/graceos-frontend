"use client"

import { KeyRound, ShieldCheck, UserCheck, Users as UsersIcon } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import type { UsersCollection } from "@/modules/users/types"

interface Props {
  usersData?: UsersCollection
  isLoading?: boolean
}

export function UserStatsCards({ usersData, isLoading }: Props) {
  const { t } = useTranslation()
  const meta = usersData?.meta
  const total = meta?.total || 0
  const activeUsers = meta?.active_users || 0
  const systemRoles = meta?.roles || 0
  const rolesAssign = meta?.roles_assign || 0
  const activePct = total > 0 ? Math.round((activeUsers / total) * 100) : 0

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={4}>
      <StatCard
        icon={UsersIcon}
        label={t("users.stats.total_users")}
        value={total}
        note={t("users.stats.total_users_desc")}
      />
      <StatCard
        icon={UserCheck}
        label={t("users.stats.active_users")}
        value={activeUsers}
        highlight={`${activePct}%`}
        tone="positive"
        note={t("users.stats.active_users_desc").replace("{percentage}", String(activePct))}
      />
      <StatCard
        icon={ShieldCheck}
        label={t("users.stats.system_roles")}
        value={systemRoles}
        note={t("users.stats.system_roles_desc")}
      />
      <StatCard
        icon={KeyRound}
        label={t("users.stats.roles_assign")}
        value={rolesAssign}
        note={t("users.stats.roles_assign_desc")}
      />
    </StatCardsGrid>
  )
}
