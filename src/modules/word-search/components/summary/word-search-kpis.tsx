"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { useWordSearchSummary } from "../../hooks/useWordSearchQueries";
import { LevelsAheadAlert } from "./levels-ahead-alert";

/** Figures at the top of the module and the warning when curated levels run low. */
export function WordSearchKpis() {
  const { t } = useTranslation();
  const { data, isLoading } = useWordSearchSummary();

  if (isLoading || !data) return <Skeleton className="h-28 w-full rounded-xl" />;

  const kpis = [
    { label: t("word_search.kpis.worlds"), value: data.worlds_published, hint: t("word_search.kpis.worlds_hint", { count: data.worlds_draft }) },
    { label: t("word_search.kpis.levels"), value: data.curated_levels, hint: t("word_search.kpis.levels_hint", { count: data.draft_levels }) },
    { label: t("word_search.kpis.furthest"), value: data.furthest_level, hint: t("word_search.kpis.players", { count: data.players }) },
    { label: t("word_search.kpis.themes"), value: data.themes_active, hint: t("word_search.kpis.themes_hint", { count: data.auto_levels }) },
  ];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label}>
            <CardContent className="flex flex-col gap-1">
              <span className="text-sm text-muted-foreground">{kpi.label}</span>
              <span className="text-2xl font-semibold tabular-nums">{kpi.value}</span>
              <span className="text-xs text-muted-foreground">{kpi.hint}</span>
            </CardContent>
          </Card>
        ))}
      </div>
      <LevelsAheadAlert summary={data} />
    </div>
  );
}
