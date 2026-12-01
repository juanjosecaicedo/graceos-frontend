"use client";

import { useParams } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { PlanDetailContent } from "@/modules/worship/components/plans/plan-detail-content";
import { LayoutPage } from "../../../layoutPage";

export default function WorshipPlanDetailPage() {
  const { t, locale } = useTranslation();
  const params = useParams<{ id: string }>();

  return (
    <LayoutPage
      permission_view={[PERMISSIONS.WORSHIP.VIEW, PERMISSIONS.WORSHIP.MANAGE]}
      title={t("worship.plans.detail.title")}
      description={t("worship.plans.detail.description")}
      backUrl={`/${locale}/worship`}
      docsUrl="/docs/alabanza"
      breadcrumbs={[
        { label: t("worship.title"), href: `/${locale}/worship` },
        { label: t("worship.plans.detail.title") },
      ]}
    >
      <PlanDetailContent planId={params.id} />
    </LayoutPage>
  );
}
