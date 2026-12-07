"use client";

import { useState } from "react";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { useStatistics } from "@/hooks/queries/useStatistics";
import { PERMISSIONS } from "@/lib/permissions";
import { DailyChallengeWidget } from "@/modules/daily-challenges/components/dashboard/daily-challenge-widget";
import { ActivityCard } from "@/modules/dashboard/components/activity/activity-card";
import { AlertChips } from "@/modules/dashboard/components/alerts/alert-chips";
import { BirthdaysCard } from "@/modules/dashboard/components/birthdays/birthdays-card";
import { ChartsRow } from "@/modules/dashboard/components/charts/charts-row";
import { DashboardHeader } from "@/modules/dashboard/components/header/dashboard-header";
import { KpiGrid } from "@/modules/dashboard/components/kpi/kpi-grid";
import { TrendsCard } from "@/modules/dashboard/components/trends/trends-card";
import { useSelectedChurch } from "@/modules/dashboard/hooks/useSelectedChurch";
import type { Period } from "@/modules/dashboard/types/period";

export default function DashboardContent() {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const { church, churchId } = useSelectedChurch();
  const [period, setPeriod] = useState<Period>("month");
  const [range, setRange] = useState<DateRange>();
  const custom = Boolean(range?.from && range.to);
  const { data } = useStatistics({
    churchIds: churchId ? String(churchId) : "all",
    ...(custom && {
      startDate: format(range!.from!, "yyyy-MM-dd"),
      endDate: format(range!.to!, "yyyy-MM-dd"),
    }),
  });
  const stats = data?.data;

  return (
    <div className="mx-auto flex w-full flex-col gap-5 sm:px-3 sm:pt-2 sm:pb-6">
      <DashboardHeader
        period={period}
        range={range}
        onPeriodChange={setPeriod}
        onRangeChange={setRange}
      />
      <KpiGrid stats={stats} custom={custom} />
      <AlertChips churchId={churchId} />
      <div className="flex flex-wrap gap-5">
        <TrendsCard
          period={period}
          range={range}
          churchId={churchId}
          churchName={church?.name ?? t("dashboard.trends.all_churches")}
        />
        <BirthdaysCard churchId={churchId} />
      </div>
      <div className="flex flex-wrap items-start gap-5">
        <DailyChallengeWidget church={churchId} />
        {hasPermission(PERMISSIONS.AUDIT_LOGS.VIEW) && <ActivityCard />}
      </div>
      {stats && <ChartsRow stats={stats} />}
    </div>
  );
}
