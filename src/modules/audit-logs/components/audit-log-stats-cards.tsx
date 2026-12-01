"use client";

import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, Activity, Layers } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import type { AuditLogsCollection } from "../types";
import { AuditStatCard } from "./audit-stat-card";

interface AuditLogStatsCardsProps {
  logsCollection?: AuditLogsCollection;
  isLoading?: boolean;
}

export function AuditLogStatsCards({ logsCollection, isLoading }: AuditLogStatsCardsProps) {
  const { t } = useTranslation();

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
    );
  }

  const meta = logsCollection?.meta;
  const total = meta?.total ?? 0;
  const entitiesCount = meta?.entities?.length ?? 0;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <AuditStatCard
        title={t("audit_logs.stats.total_records") || "Registros totales"}
        icon={<Activity className="size-4" />}
        iconClassName="bg-primary/10 text-primary border-primary/20"
        hoverBorderClassName="hover:border-primary/30"
        value={total}
        badge={t("audit_logs.stats.historical") || "Histórico"}
        badgeClassName="bg-primary/5 text-primary border-primary/20"
        progressValue={100}
        description={t("audit_logs.stats.total_desc") || "Actividades registradas en el sistema"}
      />
      <AuditStatCard
        title={t("audit_logs.stats.monitored_entities") || "Entidades monitoreadas"}
        icon={<Layers className="size-4" />}
        iconClassName="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
        hoverBorderClassName="hover:border-blue-500/30"
        value={entitiesCount}
        badge={t("audit_logs.stats.active") || "Activas"}
        badgeClassName="bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20"
        progressValue={entitiesCount > 0 ? 100 : 0}
        progressClassName="bg-blue-500/10"
        description={t("audit_logs.stats.entities_desc") || "Tipos de recursos rastreados en la auditoría"}
      />
      <AuditStatCard
        title={t("audit_logs.stats.system_status") || "Estado del Sistema"}
        icon={<ShieldCheck className="size-4" />}
        iconClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
        hoverBorderClassName="hover:border-emerald-500/30"
        value={t("audit_logs.stats.protected") || "Protegido"}
        valueClassName="text-emerald-600 dark:text-emerald-400"
        badge={t("audit_logs.stats.audit_active") || "Auditoría Activa"}
        badgeClassName="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
        progressValue={100}
        progressClassName="bg-emerald-500/10"
        description={t("audit_logs.stats.status_desc") || "Registro inmutable y trazabilidad en tiempo real"}
        className="sm:col-span-2 lg:col-span-1"
      />
    </div>
  );
}
