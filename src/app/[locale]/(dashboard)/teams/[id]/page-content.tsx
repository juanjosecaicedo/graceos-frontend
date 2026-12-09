"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Pencil } from "lucide-react";
import { LayoutPage } from "@/app/[locale]/(dashboard)/layoutPage";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { TeamDetailContent } from "@/modules/teams/components/detail/team-detail-content";
import { useTeam } from "@/modules/teams/hooks/useTeamsQueries";
import { pluralKey } from "@/modules/teams/utils/team-member";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";

export default function TeamDetailPage() {
  const teamId = useParams().id as string;
  const { t } = useTranslation();
  const team = useTeam(teamId).data?.data.attributes;
  const members = team?.members_count ?? 0;
  const leaders = team?.leaders_count ?? 0;
  const description = team
    ? [team.church?.data.name, t(pluralKey("teams.table.members_count", members), { count: members }),
      t(pluralKey("teams.detail.leaders_count", leaders), { count: leaders })].filter(Boolean).join(" · ")
    : "";

  return (
    <LayoutPage
      breadcrumbs={[
        { href: "/teams", label: t("teams.page.breadcrumbs") },
        { label: team?.name ?? t("teams.detail.title") },
      ]}
      permission_view={PERMISSIONS.TEAMS.VIEW}
      title={team?.name ?? t("teams.detail.title")}
      description={description}
      backUrl="/teams"
      toolbar={
        <PermissionGuard permissions={[PERMISSIONS.TEAMS.EDIT]}>
          <Button asChild variant="outline">
            <Link href={`/teams/${teamId}/edit`}><Pencil data-icon="inline-start" />{t("teams.detail.edit")}</Link>
          </Button>
        </PermissionGuard>
      }
    >
      <TeamDetailContent teamId={teamId} />
    </LayoutPage>
  );
}
