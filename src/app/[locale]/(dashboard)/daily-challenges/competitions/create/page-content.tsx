"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { CompetitionForm } from "@/modules/daily-challenges/components/competitions/competition-form";
import { groupCompetitionsApi } from "@/modules/daily-challenges/api-client/group-competitions";
import { useGroupCompetitionMutations } from "@/modules/daily-challenges/hooks/useGroupCompetitionMutations";
import { LayoutPage } from "../../../layoutPage";

export default function CreateCompetitionPageContent() {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { create } = useGroupCompetitionMutations();
  // This page stays mounted (hidden) after leaving it, so a new key gives a blank form each time.
  const [round, setRound] = useState(0);
  const back = () => {
    setRound((n) => n + 1);
    router.push(`/${locale}/daily-challenges?tab=groups`);
  };

  return (
    <LayoutPage
      title={t("daily_challenges.competitions.create.title")}
      description={t("daily_challenges.competitions.create.description")}
      permission_view={PERMISSIONS.DAILY_CHALLENGES.CREATE}
      backUrl="/daily-challenges?tab=groups"
      breadcrumbs={[
        { label: t("daily_challenges.list.breadcrumb"), href: "/daily-challenges" },
        { label: t("daily_challenges.competitions.breadcrumb"), href: "/daily-challenges?tab=groups" },
        { label: t("daily_challenges.competitions.create.breadcrumb") },
      ]}
    >
      <CompetitionForm
        key={round}
        isPending={create.isPending}
        onCancel={back}
        onSubmit={async (data, image) => {
          const { data: created } = await create.mutateAsync(data);
          if (image) await groupCompetitionsApi.uploadImage(created.id, image).catch(() => undefined);
          setRound((n) => n + 1);
          router.push(`/${locale}/daily-challenges/competitions/${created.id}`);
        }}
      />
    </LayoutPage>
  );
}
