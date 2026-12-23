"use client"

import { Key, Shield, Users } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  meta?: {
    total?: number
    assign_to_user?: number
    permissions?: number
  }
}

export function RolesStatsCards({ meta }: Props) {
  const { t } = useTranslation()

  return (
    <StatCardsGrid skeletonCount={3}>
      <StatCard
        icon={Shield}
        label={t("roles.stats.total_roles")}
        value={meta?.total ?? 0}
        note={t("roles.stats.total_roles_desc")}
      />
      <StatCard
        icon={Users}
        label={t("roles.stats.assigned_users")}
        value={meta?.assign_to_user ?? 0}
        note={t("roles.stats.assigned_users_desc")}
      />
      <StatCard
        icon={Key}
        label={t("roles.stats.available_permissions")}
        value={meta?.permissions ?? 0}
        note={t("roles.stats.available_permissions_desc")}
      />
    </StatCardsGrid>
  )
}
