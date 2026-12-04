"use client";

import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { AiGeneratorContent } from "@/modules/daily-challenges/components/ai/ai-generator-content";
import { LayoutPage } from "../../layoutPage";

export default function GenerateDailyChallengesPageContent() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("daily_challenges.ai.title")}
      description={t("daily_challenges.ai.description")}
      permission_view={PERMISSIONS.DAILY_CHALLENGES.CREATE}
      backUrl="/daily-challenges"
      breadcrumbs={[
        { label: t("daily_challenges.list.breadcrumb"), href: "/daily-challenges" },
        { label: t("daily_challenges.ai.breadcrumb") },
      ]}
    >
      <AiGeneratorContent />
    </LayoutPage>
  );
}
