"use client";

import Link from "next/link";
import { cn } from "cn";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import type { AttendancePerson } from "../../types/gatherings";
import { formatDayMonth } from "../../utils/gatherings";

export function PersonRow({ id, person }: { id: string; person: AttendancePerson }) {
  const { t, locale } = useTranslation();
  const { name, color, avatar_url, last_attendance_on, weeks, next_visit_on } = person;
  const attended = weeks.filter(Boolean).length;

  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-2.5 px-4 py-3">
      <div className="flex flex-1 basis-64 items-center gap-3">
        <UserAvatar name={name} color={color} avatar={avatar_url} className="size-10" />
        <div className="min-w-0">
          <PermissionGuard permissions={[PERMISSIONS.MEMBERS.VIEW]} fallback={<p className="font-semibold">{name}</p>}>
            <Link href={`/${locale}/members/${id}`} className="font-semibold underline-offset-4 hover:underline">{name}</Link>
          </PermissionGuard>
          <p className="text-muted-foreground">
            {last_attendance_on ? t("attendances.people.last", { date: formatDayMonth(last_attendance_on, locale) }) : t("attendances.people.never")}
          </p>
        </div>
      </div>
      <div className="flex w-56 items-center gap-2.5">
        <span role="img" aria-label={t("attendances.people.weeks_label", { count: attended, total: weeks.length })} className="flex gap-1">
          {weeks.map((came, index) => (
            <span
              key={index}
              className={cn("size-3.5 rounded border", came ? "border-primary bg-primary dark:border-green-500 dark:bg-green-500" : "border-muted-foreground/60")}
            />
          ))}
        </span>
        <span aria-hidden="true" className="whitespace-nowrap text-muted-foreground tabular-nums">
          {t("attendances.people.weeks_short", { count: attended, total: weeks.length })}
        </span>
      </div>
      <div className="flex w-full sm:w-40 sm:justify-end">
        {next_visit_on ? (
          <p className="text-muted-foreground">{t("attendances.people.visit_on", { date: formatDayMonth(next_visit_on, locale) })}</p>
        ) : (
          <PermissionGuard permissions={[PERMISSIONS.PASTORAL_VISITS.CREATE]}>
            <Button asChild variant="outline" className="h-11 flex-1 sm:h-10 sm:flex-none">
              <Link href={`/${locale}/pastoral-visits/create?member_id=${id}`} aria-label={t("attendances.people.schedule_label", { name })}>
                {t("attendances.people.schedule")}
              </Link>
            </Button>
          </PermissionGuard>
        )}
      </div>
    </li>
  );
}
