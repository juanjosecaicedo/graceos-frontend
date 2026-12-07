"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { CompetitionForm } from "@/modules/daily-challenges/components/competitions/competition-form";
import { useGroupCompetition } from "@/modules/daily-challenges/hooks/useChallengeGameQueries";
import { useGroupCompetitionMutations } from "@/modules/daily-challenges/hooks/useGroupCompetitionMutations";

export default function EditCompetitionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { data, isLoading } = useGroupCompetition(id);
  const { update } = useGroupCompetitionMutations();
  const back = () => router.push(`/${locale}/daily-challenges?tab=groups`);

  return (
    <LayoutPage
      title={t("daily_challenges.competitions.edit.title")}
      description={t("daily_challenges.competitions.edit.description")}
      permission_view={PERMISSIONS.DAILY_CHALLENGES.EDIT}
      backUrl="/daily-challenges?tab=groups"
      breadcrumbs={[
        { label: t("daily_challenges.list.breadcrumb"), href: "/daily-challenges" },
        { label: t("daily_challenges.competitions.breadcrumb"), href: "/daily-challenges?tab=groups" },
        { label: t("daily_challenges.competitions.edit.breadcrumb") },
      ]}
    >
      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : !data ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("daily_challenges.competitions.not_found")}</p>
      ) : (
        <CompetitionForm
          // Remount per competition: this page stays mounted between visits.
          key={data.data.id}
          initialData={data.data}
          isPending={update.isPending}
          onCancel={back}
          onSubmit={async (payload) => {
            await update.mutateAsync({ id, ...payload });
            back();
          }}
        />
      )}
    </LayoutPage>
  );
}
