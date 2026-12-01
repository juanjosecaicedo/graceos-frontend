"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { VolunteerOpportunityDetailContent } from "@/modules/volunteer-opportunities/components/volunteer-opportunity-detail-content";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  params: Promise<{ id: string }>;
}

export default function VolunteerOpportunityDetailPage({ params }: Props) {
  const { id } = use(params);
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      breadcrumbs={[
        { href: `/${locale}/volunteering`, label: t("volunteering.title") },
        { label: t("volunteering.opportunities.detail_breadcrumb") },
      ]}
      permission_view={PERMISSIONS.VOLUNTEER_OPPORTUNITIES.VIEW}
      title={t("volunteering.opportunities.detail_title")}
      description={t("volunteering.opportunities.detail_description")}
      backUrl={`/${locale}/volunteering`}
    >
      <VolunteerOpportunityDetailContent opportunityId={id} />
    </LayoutPage>
  );
}
