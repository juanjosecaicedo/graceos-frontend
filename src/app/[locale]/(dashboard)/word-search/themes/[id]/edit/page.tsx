"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { ThemeForm } from "@/modules/word-search/components/theme-form/theme-form";
import { useWordSearchTheme } from "@/modules/word-search/hooks/useWordSearchQueries";
import { useWordSearchThemeMutations } from "@/modules/word-search/hooks/useWordSearchThemeMutations";

export default function EditWordSearchThemePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { data: theme, isLoading } = useWordSearchTheme(id);
  const { update } = useWordSearchThemeMutations();

  return (
    <LayoutPage
      title={theme?.attributes.title ?? t("word_search.themes.edit_title")}
      description={t("word_search.themes.edit_description")}
      permission_view={PERMISSIONS.WORD_SEARCH.VIEW}
      backUrl="/word-search"
      breadcrumbs={[
        { label: t("word_search.breadcrumb"), href: "/word-search" },
        { label: theme?.attributes.title ?? t("word_search.themes.edit_title") },
      ]}
    >
      {isLoading ? <Skeleton className="h-96 w-full rounded-xl" /> : !theme ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("word_search.not_found")}</p>
      ) : (
        <ThemeForm
          key={`${theme.id}-${theme.attributes.updated_at}`}
          initialData={theme}
          isPending={update.isPending}
          onCancel={() => router.push(`/${locale}/word-search`)}
          onSubmit={async (data) => {
            await update.mutateAsync({ id, ...data });
            router.push(`/${locale}/word-search`);
          }}
        />
      )}
    </LayoutPage>
  );
}
