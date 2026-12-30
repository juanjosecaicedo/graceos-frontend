"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { useAttendancePeople } from "../../hooks/useAttendanceQueries";
import { formatDayMonth } from "../../utils/gatherings";
import { SidePanel } from "../side-panel";

const SHOWN = 3;

export function StoppedCard() {
  const { t, locale } = useTranslation();
  const { data } = useAttendancePeople({ filter: "stopped", per_page: SHOWN });
  if (!data) return null;
  const total = data.counts.stopped;

  return (
    <SidePanel title={t("attendances.people.filters.stopped")} description={t("attendances.people.stopped_description")}>
      {total === 0 && <p>{t("attendances.people.stopped_empty")}</p>}
      {total > 0 && (
        <ul className="flex flex-col gap-3">
          {data.people.slice(0, SHOWN).map(({ id, attributes }) => (
            <li key={id} className="flex items-center gap-3">
              <UserAvatar name={attributes.name} color={attributes.color} avatar={attributes.avatar_url} className="size-9" />
              <div className="min-w-0">
                <p className="font-semibold">{attributes.name}</p>
                <p className="text-muted-foreground">{t("attendances.people.last", { date: formatDayMonth(attributes.last_attendance_on!, locale) })}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      {total > 0 && (
        <Button asChild variant="outline" className="h-11 sm:h-10">
          <Link href={`/${locale}/attendance?tab=people`}>
            {total === 1 ? t("attendances.people.see_one") : t("attendances.people.see_many", { count: total })}
          </Link>
        </Button>
      )}
    </SidePanel>
  );
}
