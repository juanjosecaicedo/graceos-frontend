"use client";

import { useParams } from "next/navigation";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { TeamEditContent } from "@/modules/teams/components/team-edit-content";
import { useTeam } from "@/modules/teams/hooks/useTeamsQueries";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export default function EditTeamPage() {
  const teamId = useParams().id as string;
  const { t } = useTranslation();
  const { data } = useTeam(teamId);
  const name = data?.data.attributes.name ?? t("teams.edit.title");

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/teams", label: t("teams.page.breadcrumbs") },
        { href: `/teams/${teamId}`, label: name },
        { label: t("teams.edit.title") },
      ]}
      permission_view={PERMISSIONS.TEAMS.EDIT}
      title={t("teams.edit.title")}
      description={t("teams.edit.description")}
      backUrl={`/teams/${teamId}`}
    >
      <TeamEditContent teamId={teamId} />
    </LayoutPage>
  );
}
