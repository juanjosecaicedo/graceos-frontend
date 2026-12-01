"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { usePermissions } from "@/components/auth/permission-guard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useDailyChallengeCalendar } from "../hooks/useDailyChallengesQueries";
import { ChallengeCalendar } from "./calendar/challenge-calendar";
import { ChallengeMonthNav, currentMonth } from "./calendar/challenge-month-nav";
import { ChallengeMonthStats } from "./calendar/challenge-month-stats";
import { ChallengeLeaderboard } from "./leaderboard/challenge-leaderboard";
import { ChallengeList } from "./list/challenge-list";

/** Daily challenge home: month calendar, list of questions and ranking. */
export default function DailyChallengesContent() {
  const { t } = useTranslation();
  const permissions = usePermissions();
  const [month, setMonth] = useState(currentMonth);
  const { data, isLoading } = useDailyChallengeCalendar({ month });
  const { data: session } = useSession();
  const canCreate = permissions.hasPermission(PERMISSIONS.DAILY_CHALLENGES.CREATE);
  const canSeeStats = permissions.hasPermission(PERMISSIONS.DAILY_CHALLENGES.STATS);

  return (
    <Tabs defaultValue="calendar" className="flex flex-col gap-6">
      <TabsList>
        <TabsTrigger value="calendar">{t("daily_challenges.tabs.calendar")}</TabsTrigger>
        <TabsTrigger value="list">{t("daily_challenges.tabs.list")}</TabsTrigger>
        {canSeeStats && <TabsTrigger value="ranking">{t("daily_challenges.tabs.ranking")}</TabsTrigger>}
      </TabsList>

      <TabsContent value="calendar" className="flex flex-col gap-6">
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
          canCreate={canCreate}
          maxPerDay={data?.meta.max_per_day ?? 1}
          isSystem={Boolean(session?.user?.is_system)}
        />
      </TabsContent>

      <TabsContent value="list">
        <ChallengeList />
      </TabsContent>

      {canSeeStats && (
        <TabsContent value="ranking">
          <ChallengeLeaderboard />
        </TabsContent>
      )}
    </Tabs>
  );
}
