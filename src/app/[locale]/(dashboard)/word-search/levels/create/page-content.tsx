"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LevelForm } from "@/modules/word-search/components/level-form/level-form";
import { useWordSearchLevelMutations } from "@/modules/word-search/hooks/useWordSearchLevelMutations";
import { useWordSearchWorld } from "@/modules/word-search/hooks/useWordSearchQueries";

export default function CreateWordSearchLevelPageContent() {
  const router = useRouter();
  const worldId = useSearchParams().get("world") ?? undefined;
  const { t, locale } = useTranslation();
  const { data: world, isLoading } = useWordSearchWorld(worldId);
  const { create } = useWordSearchLevelMutations();
  const backUrl = `/word-search/worlds/${worldId}/edit`;
  const a = world?.attributes;
  const number = a?.first_number ? a.first_number + (a.levels_count ?? 0) : null;

  return (
    <LayoutPage
      title={t("word_search.levels.create_title")}
      description={a ? t("word_search.levels.create_description", { world: a.title }) : undefined}
      permission_view={PERMISSIONS.WORD_SEARCH.MANAGE}
      backUrl={backUrl}
      breadcrumbs={[
        { label: t("word_search.breadcrumb"), href: "/word-search" },
        { label: a?.title ?? "…", href: backUrl },
        { label: t("word_search.levels.create_title") },
      ]}
    >
      {isLoading ? <Skeleton className="h-96 w-full rounded-xl" /> : !world ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("word_search.not_found")}</p>
      ) : (
        <LevelForm
          number={number}
          isPending={create.isPending}
          onCancel={() => router.push(`/${locale}${backUrl}`)}
          onSubmit={async (data) => {
            await create.mutateAsync({ ...data, world_id: Number(world.id) });
            router.push(`/${locale}${backUrl}`);
          }}
        />
      )}
    </LayoutPage>
  );
}
