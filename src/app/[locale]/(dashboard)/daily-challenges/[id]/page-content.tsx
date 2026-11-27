"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { ChallengeDetailContent } from "@/modules/daily-challenges/components/detail/challenge-detail-content";

export default function DailyChallengeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("daily_challenges.detail.title")}
      permission_view={PERMISSIONS.DAILY_CHALLENGES.VIEW}
      backUrl="/daily-challenges"
      breadcrumbs={[
        { label: t("daily_challenges.list.breadcrumb"), href: "/daily-challenges" },
        { label: t("daily_challenges.detail.breadcrumb") },
      ]}
    >
      <ChallengeDetailContent id={id} />
    </LayoutPage>
  );
}
