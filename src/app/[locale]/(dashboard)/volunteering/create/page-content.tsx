"use client";

import { LayoutPage } from "../../layoutPage";
import { Card, CardContent } from "@/components/ui/card";
import { VolunteerOpportunityForm } from "@/modules/volunteer-opportunities/components/volunteer-opportunity-form";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";

export default function CreateVolunteerOpportunityPage() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      breadcrumbs={[
        { href: `/${locale}/volunteering`, label: t("volunteering.title") },
        { label: t("volunteering.opportunities.create_title") },
      ]}
      permission_view={PERMISSIONS.VOLUNTEER_OPPORTUNITIES.CREATE}
      title={t("volunteering.opportunities.create_title")}
      description={t("volunteering.opportunities.create_description")}
      backUrl={`/${locale}/volunteering`}
    >
      <Card>
        <CardContent className="pt-6">
          <VolunteerOpportunityForm mode="create" />
        </CardContent>
      </Card>
    </LayoutPage>
  );
}
