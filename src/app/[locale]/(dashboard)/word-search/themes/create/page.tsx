"use client";

import { useRouter } from "next/navigation";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { ThemeForm } from "@/modules/word-search/components/theme-form/theme-form";
import { useWordSearchThemeMutations } from "@/modules/word-search/hooks/useWordSearchThemeMutations";

export default function CreateWordSearchThemePage() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { create } = useWordSearchThemeMutations();

  return (
    <LayoutPage
      title={t("word_search.themes.create_title")}
      description={t("word_search.themes.description")}
      permission_view={PERMISSIONS.WORD_SEARCH.MANAGE}
      backUrl="/word-search"
      breadcrumbs={[
        { label: t("word_search.breadcrumb"), href: "/word-search" },
        { label: t("word_search.themes.create_title") },
      ]}
    >
      <ThemeForm
        isPending={create.isPending}
        onCancel={() => router.push(`/${locale}/word-search`)}
        onSubmit={async (data) => {
          await create.mutateAsync(data);
          router.push(`/${locale}/word-search`);
        }}
      />
    </LayoutPage>
  );
}
