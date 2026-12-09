"use client";

import { useTranslation } from "@/context/i18n-context";
import { cn } from "cn";
import { GroupCompetitionAttributes } from "../../../types";
import { formatDay } from "../competition-dates";

const ORDER = ["draft", "applications", "voting", "scheduled", "active", "finished"] as const;

/** The four steps of a competition (two without representatives), marking the current one. */
export function CompetitionStages({ competition: c }: { competition: GroupCompetitionAttributes }) {
  const { t, locale } = useTranslation();
  const k = (key: string, params?: Record<string, string | number>) => t(`daily_challenges.competitions.detail.stages.${key}`, params);
  const range = (a: string | null, b: string | null) => `${formatDay(a, locale)} – ${formatDay(b, locale)}`;
  const at = ORDER.indexOf(c.stage);

  const steps = [
    ...(c.has_representatives
      ? [
          { key: "applications", detail: k("applications_detail", { range: range(c.applications_start_on, c.applications_end_on), count: c.candidates_count ?? 0 }), from: 1, until: 2 },
          {
            key: "voting",
            detail: c.stage === "voting"
              ? k("voting_closes", { range: range(c.voting_start_on, c.voting_end_on), date: formatDay(c.voting_end_on, locale) })
              : range(c.voting_start_on, c.voting_end_on),
            from: 2,
            until: 3,
          },
        ]
      : []),
    {
      key: "active",
      detail: c.has_representatives
        ? k("active_detail", { range: range(c.starts_on, c.ends_on), count: c.questions_per_day })
        : range(c.starts_on, c.ends_on),
      from: 4,
      until: 5,
    },
    { key: "finished", detail: c.winner_name ? k("winner", { name: c.winner_name }) : k("results_detail"), from: 5, until: 99 },
  ];

  return (
    <ol className={cn("grid gap-3", c.has_representatives ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-2")}>
      {steps.map((s) => {
        const state = at >= s.until ? "done" : at >= s.from ? "now" : "next";
        return (
          <li
            key={s.key} aria-current={state === "now" ? "step" : undefined}
            className={cn("flex flex-col gap-1 rounded-xl border p-3.5", state === "now" && "border-primary bg-primary/5")}
          >
            <span className={cn("mb-1.5 h-1 rounded-full bg-border", state === "done" && "bg-foreground", state === "now" && "bg-primary")} />
            <span className="text-sm font-medium">{t(`daily_challenges.competitions.stage.${s.key}`)}</span>
            <span className="text-xs text-muted-foreground">{s.detail}</span>
          </li>
        );
      })}
    </ol>
  );
}
