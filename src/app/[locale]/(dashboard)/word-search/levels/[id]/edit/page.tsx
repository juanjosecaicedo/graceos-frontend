"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LevelForm } from "@/modules/word-search/components/level-form/level-form";
import { useWordSearchLevelMutations } from "@/modules/word-search/hooks/useWordSearchLevelMutations";
import { useWordSearchLevel } from "@/modules/word-search/hooks/useWordSearchQueries";

export default function EditWordSearchLevelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { data: level, isLoading } = useWordSearchLevel(id);
  const { update } = useWordSearchLevelMutations();
  const a = level?.attributes;
  const backUrl = a?.world_id ? `/word-search/worlds/${a.world_id}/edit` : "/word-search";
  const title = a?.number ? t("word_search.levels.edit_title_number", { number: a.number }) : t("word_search.levels.edit_title");

  return (
    <LayoutPage
      title={title}
      description={a?.world_title ?? undefined}
      permission_view={PERMISSIONS.WORD_SEARCH.VIEW}
      backUrl={backUrl}
      breadcrumbs={[
        { label: t("word_search.breadcrumb"), href: "/word-search" },
        ...(a?.world_title ? [{ label: a.world_title, href: backUrl }] : []),
        { label: title },
      ]}
    >
      {isLoading ? <Skeleton className="h-96 w-full rounded-xl" /> : !level ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("word_search.not_found")}</p>
      ) : (
        <LevelForm
          key={`${level.id}-${level.attributes.updated_at}`}
          initialData={level}
          number={a?.number}
          isPending={update.isPending}
          onCancel={() => router.push(`/${locale}${backUrl}`)}
          onSubmit={async (data) => {
            await update.mutateAsync({ id, ...data });
            router.push(`/${locale}${backUrl}`);
          }}
        />
      )}
    </LayoutPage>
  );
}
