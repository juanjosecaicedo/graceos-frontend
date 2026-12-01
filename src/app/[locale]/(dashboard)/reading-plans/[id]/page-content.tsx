"use client";

import { use } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "../../layoutPage";
import { useReadingPlan } from "@/modules/reading-plans/hooks/useReadingPlansQueries";
import { ReadingPlanDetailContent } from "@/modules/reading-plans/components/reading-plan-detail-content";

export default function ReadingPlanDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { t } = useTranslation();
  const { data, isLoading } = useReadingPlan(id);
  const plan = data?.data;

  return (
    <LayoutPage
      title={isLoading ? t("common.loading") : plan?.attributes.title ?? t("reading_plans.detail.title")}
      description={isLoading ? "" : plan?.attributes.description ?? ""}
      permission_view={PERMISSIONS.READING_PLANS.VIEW}
      backUrl="/reading-plans"
      breadcrumbs={[
        { label: t("reading_plans.list.breadcrumb"), href: "/reading-plans" },
        { label: isLoading ? "..." : plan?.attributes.title ?? t("reading_plans.detail.title") },
      ]}
    >
      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-lg" />
      ) : !plan ? (
        <p className="text-muted-foreground">{t("reading_plans.detail.not_found")}</p>
      ) : (
        <ReadingPlanDetailContent plan={plan} />
      )}
    </LayoutPage>
  );
}
