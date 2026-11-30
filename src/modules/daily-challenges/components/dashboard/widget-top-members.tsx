"use client";

import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { DailyChallengeSummary } from "../../types";

/** The month's three best members of the church in view. */
export function WidgetTopMembers({ members }: { members: DailyChallengeSummary["top_members"] }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{t("daily_challenges.widget.top_title")}</span>
      {members.length === 0 ? (
        <p className="rounded-xl border border-dashed p-4 text-center text-xs text-muted-foreground">
          {t("daily_challenges.widget.top_empty")}
        </p>
      ) : (
        <ol className="flex flex-col gap-1.5">
          {members.map((m) => (
            <li key={m.rank} className="flex items-center gap-2.5 rounded-xl border p-2.5">
              <span className="w-4 text-sm font-bold tabular-nums text-muted-foreground">{m.rank}</span>
              <UserAvatar name={m.name} className="size-8 rounded-lg" />
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">{m.name}</span>
                <span className="text-[11px] text-muted-foreground">
                  {t("daily_challenges.widget.streak_days", { count: m.current_streak })}
                </span>
              </div>
              <span className="text-sm font-bold tabular-nums">{m.points}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
