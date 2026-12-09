"use client";

import { LayoutPage } from "../../layoutPage";
import { TeamCreateContent } from "@/modules/teams/components/team-create-content";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export default function CreateTeamPage() {
  const { t } = useTranslation();

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/teams", label: t("teams.page.breadcrumbs") },
        { label: t("teams.create.title") },
      ]}
      permission_view={PERMISSIONS.TEAMS.CREATE}
      title={t("teams.create.title")}
      description={t("teams.create.description")}
      backUrl="/teams"
    >
      <TeamCreateContent />
    </LayoutPage>
  );
}
