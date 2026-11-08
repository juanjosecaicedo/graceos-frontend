"use client";

import { useEffect } from "react";
import CampaignsContent from "@/modules/donations/components/campaigns-content";
import { useBreadcrumbs } from "@/context/BreadcrumbContext";
import { useFinancesStatistics } from "@/modules/finances/hooks/useFinancesQueries";
import { useTranslation } from "@/context/i18n-context";
import { FinancesSummaryCards } from "./finances-summary-cards";

export default function FinancesPage() {
  const { t } = useTranslation();
  const { setBreadcrumbs } = useBreadcrumbs();
  const { data: statisticsResponse } = useFinancesStatistics();

  useEffect(() => {
    setBreadcrumbs([{ label: t("donations.page.title"), href: "/finances" }]);
  }, [setBreadcrumbs, t]);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t("donations.page.title")}</h1>
          <p className="text-muted-foreground">{t("donations.page.description")}</p>
        </div>
      </div>
      <FinancesSummaryCards statistics={statisticsResponse} />
      <div className="space-y-4">
        <CampaignsContent />
      </div>
    </div>
  );
}
