"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useVolunteerOpportunity, useVolunteerOpportunitySettings } from "@/modules/volunteer-opportunities/hooks/useVolunteerOpportunities";
import { VolunteeringDisabledBanner } from "./volunteering-disabled-banner";
import { VolunteerEnrollmentsTab } from "@/modules/volunteer-enrollments/components/volunteer-enrollments-tab";
import { useTranslation } from "@/context/i18n-context";
import { VolunteerOpportunityDetailHeader } from "./volunteer-opportunity-detail-header";
import { VolunteerOpportunityDetailMetrics } from "./volunteer-opportunity-detail-metrics";

interface VolunteerOpportunityDetailContentProps {
  opportunityId: string;
}

export function VolunteerOpportunityDetailContent({ opportunityId }: VolunteerOpportunityDetailContentProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useVolunteerOpportunity(opportunityId);
  const { data: settings } = useVolunteerOpportunitySettings();

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  const opportunity = data?.data;
  if (!opportunity) {
    return <div className="py-8 text-center text-sm text-muted-foreground">{t("volunteering.opportunities.not_found")}</div>;
  }

  return (
    <div className="flex flex-col gap-6">
      {settings && !settings.volunteering_enabled && <VolunteeringDisabledBanner />}
      <Card className="overflow-hidden border border-border/80 shadow-2xs">
        <VolunteerOpportunityDetailHeader attributes={opportunity.attributes} opportunityId={opportunityId} />
        <VolunteerOpportunityDetailMetrics attributes={opportunity.attributes} />
      </Card>
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader><CardTitle className="text-base font-semibold">{t("volunteering.enrollments.section_title")}</CardTitle></CardHeader>
        <CardContent><VolunteerEnrollmentsTab opportunityId={opportunityId} /></CardContent>
      </Card>
    </div>
  );
}
