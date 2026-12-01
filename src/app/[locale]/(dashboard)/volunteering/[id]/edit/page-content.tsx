"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { VolunteerOpportunityForm } from "@/modules/volunteer-opportunities/components/volunteer-opportunity-form";
import { useVolunteerOpportunity } from "@/modules/volunteer-opportunities/hooks/useVolunteerOpportunities";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";

interface Props {
  params: Promise<{ id: string }>;
}

function EditContent({ id }: { id: string }) {
  const { t } = useTranslation();
  const { data, isLoading } = useVolunteerOpportunity(id);

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    );
  }

  const opportunity = data?.data;
  if (!opportunity) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        {t("volunteering.opportunities.not_found")}
      </div>
    );
  }

  return <VolunteerOpportunityForm mode="edit" id={opportunity.id} initial_data={opportunity.attributes} />;
}

export default function EditVolunteerOpportunityPage({ params }: Props) {
  const { id } = use(params);
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      breadcrumbs={[
        { href: `/${locale}/volunteering`, label: t("volunteering.title") },
        { href: `/${locale}/volunteering/${id}`, label: t("volunteering.opportunities.detail_breadcrumb") },
        { label: t("volunteering.opportunities.edit_title") },
      ]}
      permission_view={PERMISSIONS.VOLUNTEER_OPPORTUNITIES.EDIT}
      title={t("volunteering.opportunities.edit_title")}
      description={t("volunteering.opportunities.edit_description")}
      backUrl={`/${locale}/volunteering/${id}`}
    >
      <Card>
        <CardContent className="pt-6">
          <EditContent id={id} />
        </CardContent>
      </Card>
    </LayoutPage>
  );
}
