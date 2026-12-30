"use client";

import Link from "next/link";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import type { MemberParticipation, MemberTeam } from "../../../types/profile";
import { formatLongDate } from "../../../utils/memberDetailHelpers";
import { ProfileSection } from "../profile-section";

export function ParticipationCard({ name, participation, teams }: {
  name: string;
  participation: MemberParticipation;
  teams: MemberTeam[] | null;
}) {
  const { t, locale } = useTranslation();
  const { days, services_attended, services_held, events_attended, last_attendance_on } = participation;
  const hasRecords = services_attended > 0 || events_attended > 0;
  const figures = [
    {
      key: "services",
      value: services_held > 0 ? t("members.profile.participation.of", { attended: services_attended, held: services_held }) : services_attended,
    },
    { key: "events", value: events_attended },
  ];

  return (
    <ProfileSection
      title={t("members.profile.participation.title")}
      action={<span className="text-muted-foreground">{t("members.profile.participation.period", { days })}</span>}
    >
      {hasRecords ? (
        <dl className="flex flex-wrap gap-x-12 gap-y-4">
          {figures.map(({ key, value }) => (
            <div key={key} className="flex flex-col-reverse justify-end">
              <dt className="text-muted-foreground">{t(`members.profile.participation.${key}`)}</dt>
              <dd className="text-2xl font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <p className="flex-1 basis-64 text-pretty text-muted-foreground">
            {last_attendance_on
              ? t("members.profile.participation.last", { date: formatLongDate(last_attendance_on, locale) ?? "" })
              : t("members.profile.participation.empty", { name })}
          </p>
          <PermissionGuard permissions={[PERMISSIONS.ATTENDANCE.CREATE]}>
            <Button asChild variant="outline" className="h-11 sm:h-9">
              <Link href={`/${locale}/attendance`}>{t("members.profile.participation.register")}</Link>
            </Button>
          </PermissionGuard>
        </div>
      )}
      {teams && (
        <p className="border-t pt-4">
          <span className="text-muted-foreground">{t("members.profile.participation.teams")}: </span>
          {teams.length > 0
            ? teams.map((team) => (team.is_leader ? t("members.profile.participation.team_leader", { team: team.name }) : team.name)).join(", ")
            : t("members.profile.participation.no_teams")}
        </p>
      )}
    </ProfileSection>
  );
}
