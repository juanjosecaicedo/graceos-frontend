"use client";

import { useRouter } from "next/navigation";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { WorldForm } from "@/modules/word-search/components/world-form/world-form";
import { useWordSearchSummary } from "@/modules/word-search/hooks/useWordSearchQueries";
import { useWordSearchWorldMutations } from "@/modules/word-search/hooks/useWordSearchWorldMutations";
import { Skeleton } from "@/components/ui/skeleton";

export default function CreateWordSearchWorldPage() {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { create } = useWordSearchWorldMutations();
  // The new world starts asking for the stars its levels before it suggest.
  const { data: summary, isLoading } = useWordSearchSummary();

  return (
    <LayoutPage
      title={t("word_search.worlds.create_title")}
      description={t("word_search.worlds.create_description")}
      permission_view={PERMISSIONS.WORD_SEARCH.MANAGE}
      backUrl="/word-search"
      breadcrumbs={[
        { label: t("word_search.breadcrumb"), href: "/word-search" },
        { label: t("word_search.worlds.create_title") },
      ]}
    >
      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-xl" />
      ) : (
        <WorldForm
          suggestedStars={summary?.suggested_stars_next_world}
          isPending={create.isPending}
          onCancel={() => router.push(`/${locale}/word-search`)}
          onSubmit={async (data) => {
            const res = await create.mutateAsync(data);
            router.push(`/${locale}/word-search/worlds/${res.data.id}/edit`);
          }}
        />
      )}
    </LayoutPage>
  );
}
