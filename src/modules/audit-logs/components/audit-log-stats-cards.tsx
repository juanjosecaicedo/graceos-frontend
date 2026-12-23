"use client"

import { Activity, Layers, ShieldCheck } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import type { AuditLogsCollection } from "../types"

interface AuditLogStatsCardsProps {
  logsCollection?: AuditLogsCollection
  isLoading?: boolean
}

export function AuditLogStatsCards({ logsCollection, isLoading }: AuditLogStatsCardsProps) {
  const { t } = useTranslation()
  const meta = logsCollection?.meta
  const total = meta?.total ?? 0
  const entitiesCount = meta?.entities?.length ?? 0

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={3}>
      <StatCard
        icon={Activity}
        label={t("audit_logs.stats.total_records")}
        value={total}
        note={t("audit_logs.stats.total_desc")}
      />
      <StatCard
        icon={Layers}
        label={t("audit_logs.stats.monitored_entities")}
        value={entitiesCount}
        note={t("audit_logs.stats.entities_desc")}
      />
      <StatCard
        icon={ShieldCheck}
        label={t("audit_logs.stats.system_status")}
        value={t("audit_logs.stats.protected")}
        tone="positive"
        valueClassName="text-2xl"
        note={t("audit_logs.stats.status_desc")}
      />
    </StatCardsGrid>
  )
}
