"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { ChurchRequired } from "@/modules/church-scope/components/church-required";
import { useChurchScope } from "@/modules/church-scope/context";
import { NewBelieverDialog } from "@/modules/members/components/new-believer-dialog";
import { SpiritualTrackingContent } from "@/modules/spiritual-tracking/components/spiritual-tracking-content";

export default function SpiritualTrackingPage() {
  const { t } = useTranslation();
  const { churchId } = useChurchScope();

  return (
    <LayoutPage
      breadcrumbs={[{ label: t("spiritual_tracking_page.title") }]}
      permission_view={PERMISSIONS.SPIRITUAL_TRACKING.VIEW}
      title={t("spiritual_tracking_page.title")}
      description={t("spiritual_tracking_page.description")}
      toolbar={churchId ? <NewBelieverDialog key={churchId} defaultChurchId={churchId} triggerVariant="default" /> : undefined}
    >
      <ChurchRequired>
        <SpiritualTrackingContent key={churchId} />
      </ChurchRequired>
    </LayoutPage>
  );
}
