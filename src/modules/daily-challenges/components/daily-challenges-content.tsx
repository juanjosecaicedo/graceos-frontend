"use client";

import type { ReactNode } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { usePermissions } from "@/components/auth/permission-guard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { ChallengeBadges } from "./badges/challenge-badges";
import { ChallengeCalendarTab } from "./calendar/challenge-calendar-tab";
import { ChallengeFriends } from "./friends/challenge-friends";
import { ChallengeCompetitions } from "./competitions/challenge-competitions";
import { ChallengeLeaderboard } from "./leaderboard/challenge-leaderboard";
import { ChallengeLeagues } from "./leagues/challenge-leagues";
import { ChallengeList } from "./list/challenge-list";
import { ChallengeMissions } from "./missions/challenge-missions";

interface Tab {
  value: string;
  label: string;
  content: ReactNode;
  visible: boolean;
}

/** Daily challenge home: calendar, questions, ranking and the game around them. */
export default function DailyChallengesContent() {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const canSeeStats = hasPermission(PERMISSIONS.DAILY_CHALLENGES.STATS);

  const tabs: Tab[] = [
    { value: "calendar", label: t("daily_challenges.tabs.calendar"), content: <ChallengeCalendarTab />, visible: true },
    { value: "list", label: t("daily_challenges.tabs.list"), content: <ChallengeList />, visible: true },
    { value: "ranking", label: t("daily_challenges.tabs.ranking"), content: <ChallengeLeaderboard />, visible: canSeeStats },
    { value: "missions", label: t("daily_challenges.tabs.missions"), content: <ChallengeMissions />, visible: true },
    { value: "leagues", label: t("daily_challenges.tabs.leagues"), content: <ChallengeLeagues />, visible: canSeeStats },
    { value: "badges", label: t("daily_challenges.tabs.badges"), content: <ChallengeBadges />, visible: true },
    { value: "groups", label: t("daily_challenges.tabs.groups"), content: <ChallengeCompetitions />, visible: true },
    { value: "friends", label: t("daily_challenges.tabs.friends"), content: <ChallengeFriends />, visible: true },
  ].filter((tab) => tab.visible);

  const requested = searchParams.get("tab");
  const active = tabs.some((tab) => tab.value === requested) ? requested! : "calendar";

  const change = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "calendar") params.delete("tab");
    else params.set("tab", value);
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  return (
    <Tabs value={active} onValueChange={change} className="flex flex-col gap-6">
      <div className="overflow-x-auto">
        <TabsList>
          {tabs.map((tab) => <TabsTrigger key={tab.value} value={tab.value}>{tab.label}</TabsTrigger>)}
        </TabsList>
      </div>
      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value}>{tab.content}</TabsContent>
      ))}
    </Tabs>
  );
}
