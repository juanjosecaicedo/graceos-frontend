"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { ChallengeForm } from "@/modules/daily-challenges/components/form/challenge-form";
import { useDailyChallengesMutations } from "@/modules/daily-challenges/hooks/useDailyChallengesMutations";
import { useDailyChallenge } from "@/modules/daily-challenges/hooks/useDailyChallengesQueries";

export default function EditDailyChallengePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { t, locale } = useTranslation();
  const { data, isLoading } = useDailyChallenge(id);
  const { update } = useDailyChallengesMutations();

  return (
    <LayoutPage
      title={t("daily_challenges.edit.title")}
      description={t("daily_challenges.edit.description")}
      permission_view={PERMISSIONS.DAILY_CHALLENGES.EDIT}
      backUrl={`/daily-challenges/${id}`}
      breadcrumbs={[
        { label: t("daily_challenges.list.breadcrumb"), href: "/daily-challenges" },
        { label: t("daily_challenges.detail.breadcrumb"), href: `/daily-challenges/${id}` },
        { label: t("daily_challenges.edit.breadcrumb") },
      ]}
    >
      {isLoading ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : !data ? (
        <p className="py-8 text-center text-sm text-muted-foreground">{t("daily_challenges.detail.not_found")}</p>
      ) : (
        <ChallengeForm
          // Remount per question and version: this page stays mounted between visits.
          key={`${data.data.id}-${data.data.attributes.updated_at}`}
          initialData={data.data}
          isPending={update.isPending}
          onCancel={() => router.push(`/${locale}/daily-challenges/${id}`)}
          onSubmit={async (payload) => {
            // The church of a question cannot change; the API ignores church_id on update.
            await update.mutateAsync({ id, ...payload });
            router.push(`/${locale}/daily-challenges/${id}`);
          }}
        />
      )}
    </LayoutPage>
  );
}
