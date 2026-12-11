"use client";

import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { WorldAiGenerator } from "@/modules/word-search/components/ai/world-ai-generator";

export default function WordSearchAiPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      title={t("word_search.ai.title")}
      description={t("word_search.ai.description")}
      permission_view={PERMISSIONS.WORD_SEARCH.MANAGE}
      backUrl="/word-search"
      breadcrumbs={[
        { label: t("word_search.breadcrumb"), href: "/word-search" },
        { label: t("word_search.ai.title") },
      ]}
    >
      <WorldAiGenerator />
    </LayoutPage>
  );
}
