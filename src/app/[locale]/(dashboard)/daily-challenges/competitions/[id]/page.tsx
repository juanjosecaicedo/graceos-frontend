"use client";

import { use } from "react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { CompetitionDetail } from "@/modules/daily-challenges/components/competitions/detail/competition-detail";
import { useGroupCompetition } from "@/modules/daily-challenges/hooks/useChallengeGameQueries";

export default function CompetitionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useTranslation();
  const { data, isLoading } = useGroupCompetition(id);
  const name = data?.data.attributes.name;

  return (
    <LayoutPage
      title={name ?? t("daily_challenges.competitions.detail.title")}
      description={t("daily_challenges.competitions.detail.description")}
      permission_view={PERMISSIONS.DAILY_CHALLENGES.VIEW}
      backUrl="/daily-challenges?tab=groups"
      breadcrumbs={[
        { label: t("daily_challenges.list.breadcrumb"), href: "/daily-challenges" },
        { label: t("daily_challenges.competitions.breadcrumb"), href: "/daily-challenges?tab=groups" },
        { label: name ?? "…" },
      ]}
    >
      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : !data ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("daily_challenges.competitions.not_found")}</p>
      ) : (
        <CompetitionDetail key={data.data.id} competition={data.data} />
      )}
    </LayoutPage>
  );
}
