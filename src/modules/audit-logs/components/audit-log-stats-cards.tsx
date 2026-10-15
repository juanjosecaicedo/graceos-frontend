"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { ShieldCheck, Activity, Layers } from "lucide-react"
import { useTranslation } from "@/context/i18n-context"
import type { AuditLogsCollection } from "../types"

interface AuditLogStatsCardsProps {
  logsCollection?: AuditLogsCollection
  isLoading?: boolean
}

export function AuditLogStatsCards({ logsCollection, isLoading }: AuditLogStatsCardsProps) {
  const { t } = useTranslation()

  if (isLoading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="border-border/80 p-4">
            <Skeleton className="h-4 w-24 mb-3" />
            <Skeleton className="h-8 w-16 mb-2" />
            <Skeleton className="h-2 w-full" />
          </Card>
        ))}
      </div>
    )
  }

  const meta = logsCollection?.meta
  const total = meta?.total ?? 0
  const entitiesCount = meta?.entities?.length ?? 0

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {/* Card 1: Total Registros */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-primary/30 transition-all duration-200">
        <div className="p-4 flex flex-col gap-2">
          <div className="flex flex-row items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t("audit_logs.stats.total_records") || "Registros totales"}
            </span>
            <div className="size-8 rounded-lg bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
              <Activity className="size-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold tracking-tight text-foreground">{total}</span>
            <Badge variant="outline" className="text-[11px] font-medium bg-primary/5 text-primary border-primary/20">
              {t("audit_logs.stats.historical") || "Histórico"}
            </Badge>
          </div>
          <Progress value={100} className="h-1.5" />
          <p className="text-[11px] text-muted-foreground">
            {t("audit_logs.stats.total_desc") || "Actividades registradas en el sistema"}
          </p>
        </div>
      </Card>

      {/* Card 2: Entidades Monitoreadas */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-blue-500/30 transition-all duration-200">
        <div className="p-4 flex flex-col gap-2">
          <div className="flex flex-row items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t("audit_logs.stats.monitored_entities") || "Entidades monitoreadas"}
            </span>
            <div className="size-8 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0">
              <Layers className="size-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold tracking-tight text-foreground">{entitiesCount}</span>
            <Badge variant="outline" className="text-[11px] font-medium bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20">
              {t("audit_logs.stats.active") || "Activas"}
            </Badge>
          </div>
          <Progress value={entitiesCount > 0 ? 100 : 0} className="h-1.5 bg-blue-500/10" />
          <p className="text-[11px] text-muted-foreground">
            {t("audit_logs.stats.entities_desc") || "Tipos de recursos rastreados en la auditoría"}
          </p>
        </div>
      </Card>

      {/* Card 3: Estado de Seguridad */}
      <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-emerald-500/30 transition-all duration-200 sm:col-span-2 lg:col-span-1">
        <div className="p-4 flex flex-col gap-2">
          <div className="flex flex-row items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">
              {t("audit_logs.stats.system_status") || "Estado del Sistema"}
            </span>
            <div className="size-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <ShieldCheck className="size-4" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-extrabold tracking-tight text-emerald-600 dark:text-emerald-400">
              {t("audit_logs.stats.protected") || "Protegido"}
            </span>
            <Badge variant="outline" className="text-[11px] font-medium bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20">
              {t("audit_logs.stats.audit_active") || "Auditoría Activa"}
            </Badge>
          </div>
          <Progress value={100} className="h-1.5 bg-emerald-500/10" />
          <p className="text-[11px] text-muted-foreground">
            {t("audit_logs.stats.status_desc") || "Registro inmutable y trazabilidad en tiempo real"}
          </p>
        </div>
      </Card>
    </div>
  )
}
