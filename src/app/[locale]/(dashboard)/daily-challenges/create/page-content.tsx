"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { ChallengeForm } from "@/modules/daily-challenges/components/form/challenge-form";
import { useDailyChallengesMutations } from "@/modules/daily-challenges/hooks/useDailyChallengesMutations";
import { LayoutPage } from "../../layoutPage";

export default function CreateDailyChallengePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, t } = useTranslation();
  const { create } = useDailyChallengesMutations();
  const date = searchParams.get("date");

  return (
    <LayoutPage
      title={t("daily_challenges.create.title")}
      description={t("daily_challenges.create.description")}
      permission_view={PERMISSIONS.DAILY_CHALLENGES.CREATE}
      backUrl="/daily-challenges"
      breadcrumbs={[
        { label: t("daily_challenges.list.breadcrumb"), href: "/daily-challenges" },
        { label: t("daily_challenges.create.breadcrumb") },
      ]}
    >
      <ChallengeForm
        defaultDate={date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined}
        isPending={create.isPending}
        onCancel={() => router.push(`/${locale}/daily-challenges`)}
        onSubmit={async (data) => {
          const res = await create.mutateAsync(data);
          router.push(`/${locale}/daily-challenges/${res.data.id}`);
        }}
      />
    </LayoutPage>
  );
}
