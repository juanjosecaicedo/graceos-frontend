"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useDailyChallengeCalendar } from "../../hooks/useDailyChallengesQueries";
import { ChallengeCalendar } from "./challenge-calendar";
import { ChallengeMonthNav, currentMonth } from "./challenge-month-nav";
import { ChallengeMonthStats } from "./challenge-month-stats";

/** The month of questions: stats, month navigation and the calendar. */
export function ChallengeCalendarTab() {
  const { t } = useTranslation();
  const permissions = usePermissions();
  const [month, setMonth] = useState(currentMonth);
  const { data, isLoading } = useDailyChallengeCalendar({ month });
  const { data: session } = useSession();

  return (
    <div className="flex flex-col gap-6">
      <ChallengeMonthStats meta={data?.meta} isLoading={isLoading} />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChallengeMonthNav month={month} onChange={setMonth} />
        {data?.meta && (
          <span className="text-sm text-muted-foreground">
            {t("daily_challenges.calendar.max_per_day", { max: data.meta.max_per_day })}
          </span>
        )}
      </div>
      <ChallengeCalendar
        days={data?.data}
        isLoading={isLoading}
        canCreate={permissions.hasPermission(PERMISSIONS.DAILY_CHALLENGES.CREATE)}
        maxPerDay={data?.meta.max_per_day ?? 1}
        isSystem={Boolean(session?.user?.is_system)}
      />
    </div>
  );
}
