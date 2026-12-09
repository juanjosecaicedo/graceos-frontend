"use client";

import { Card, CardContent } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { GroupCompetitionResource } from "../../types";
import { expectedQuestions, formatDay, unitsCount } from "./competition-dates";

/** Four counters over the competitions: running, in applications or voting, seats to elect and questions ready. */
export function CompetitionKpis({ competitions }: { competitions: GroupCompetitionResource[] }) {
  const { t, locale } = useTranslation();
  const list = competitions.map((c) => c.attributes);
  const active = list.filter((c) => c.stage === "active");
  const electing = list.filter((c) => c.stage === "applications" || c.stage === "voting");
  const voting = electing.find((c) => c.stage === "voting");
  const withSeats = list.filter((c) => c.has_representatives && c.stage !== "draft" && c.stage !== "finished");
  const pending = list.filter((c) => c.has_representatives && c.stage !== "finished" && c.stage !== "active");
  const ready = pending.reduce((sum, c) => sum + (c.questions_count ?? 0), 0);
  const needed = pending.reduce((sum, c) => sum + expectedQuestions(c), 0);
  const names = (items: typeof list) => items.map((c) => c.name).join(", ") || "—";

  const kpis = [
    { key: "active", value: active.length, hint: names(active) },
    { key: "electing", value: electing.length, hint: names(electing) },
    {
      key: "seats",
      value: t("daily_challenges.competitions.kpis.of", {
        done: withSeats.reduce((sum, c) => sum + (c.elected_count ?? 0), 0),
        total: withSeats.reduce((sum, c) => sum + c.seats * unitsCount(c), 0),
      }),
      hint: voting ? t("daily_challenges.competitions.kpis.voting_closes", { date: formatDay(voting.voting_end_on, locale) }) : "—",
    },
    {
      key: "questions",
      value: t("daily_challenges.competitions.kpis.of", { done: ready, total: needed }),
      hint: needed > ready ? t("daily_challenges.competitions.kpis.missing", { count: needed - ready }) : "—",
    },
  ];

  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((k) => (
        <Card key={k.key} className="py-4">
          <CardContent className="flex flex-col gap-1 px-4">
            <span className="text-sm text-muted-foreground">{t(`daily_challenges.competitions.kpis.${k.key}`)}</span>
            <span className="text-2xl font-semibold tabular-nums">{k.value}</span>
            <span className="truncate text-xs text-muted-foreground">{k.hint}</span>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
