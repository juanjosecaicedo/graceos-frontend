"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useAuth } from "@/context/auth-context";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useFriendChallenges } from "../../hooks/useFriendChallenges";
import { FriendsKpis } from "./friends-kpis";
import { FriendsReportsCard } from "./friends-reports-card";
import { FriendsRulesCard } from "./friends-rules-card";
import { FriendsTable } from "./friends-table";

const STAGES = ["all", "active", "lobby", "pending", "finished", "cancelled"] as const;

/** "Amigos" tab: challenges members create, the rules for them and reported names. */
export function ChallengeFriends() {
  const { t } = useTranslation();
  const { hasPermission } = useAuth();
  const [stage, setStage] = useState<string>("all");
  const { data, isLoading } = useFriendChallenges(stage);
  const canEdit = hasPermission(PERMISSIONS.DAILY_CHALLENGES.EDIT);
  const k = (key: string) => t(`daily_challenges.friends.${key}`);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-semibold">{k("title")}</h2>
        <p className="text-sm text-muted-foreground">{k("description")}</p>
      </div>
      <FriendsKpis stats={data?.stats} />
      <div className="flex flex-wrap items-start gap-4">
        <Card className="min-w-0 flex-[2_1_640px] gap-0 py-0">
          <div className="flex flex-wrap items-center gap-3 border-b p-4">
            <h3 className="flex-1 text-base font-semibold">{k("list_title")}</h3>
            <ToggleGroup type="single" variant="outline" size="sm" value={stage} onValueChange={(v) => v && setStage(v)} aria-label={k("filter_label")}>
              {STAGES.map((s) => <ToggleGroupItem key={s} value={s}>{t(`daily_challenges.friends.filter.${s}`)}</ToggleGroupItem>)}
            </ToggleGroup>
          </div>
          {isLoading ? <Skeleton className="m-4 h-48" /> : <FriendsTable challenges={data?.data ?? []} canManage={canEdit} />}
        </Card>
        <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-4">
          <FriendsRulesCard canEdit={canEdit} />
          <FriendsReportsCard canEdit={canEdit} />
        </aside>
      </div>
    </div>
  );
}
