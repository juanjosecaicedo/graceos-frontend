"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { WorldForm } from "@/modules/word-search/components/world-form/world-form";
import { WorldLevelsCard } from "@/modules/word-search/components/world-form/world-levels-card";
import { useWordSearchWorld } from "@/modules/word-search/hooks/useWordSearchQueries";
import { useWordSearchWorldMutations } from "@/modules/word-search/hooks/useWordSearchWorldMutations";

export default function EditWordSearchWorldPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { data: world, isLoading } = useWordSearchWorld(id);
  const { update } = useWordSearchWorldMutations();

  return (
    <LayoutPage
      title={world?.attributes.title ?? t("word_search.worlds.edit_title")}
      description={t("word_search.worlds.edit_description")}
      permission_view={PERMISSIONS.WORD_SEARCH.VIEW}
      backUrl="/word-search"
      breadcrumbs={[
        { label: t("word_search.breadcrumb"), href: "/word-search" },
        { label: world?.attributes.title ?? t("word_search.worlds.edit_title") },
      ]}
    >
      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : !world ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("word_search.not_found")}</p>
      ) : (
        <div className="flex flex-col gap-6">
          <WorldForm
            key={`${world.id}-${world.attributes.updated_at}`}
            initialData={world}
            isPending={update.isPending}
            onCancel={() => router.push(`/${locale}/word-search`)}
            onSubmit={async (data) => { await update.mutateAsync({ id, ...data }); }}
          />
          <WorldLevelsCard world={world} />
        </div>
      )}
    </LayoutPage>
  );
}
