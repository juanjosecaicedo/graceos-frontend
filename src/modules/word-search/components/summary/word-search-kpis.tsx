"use client"

import { Flag, Globe, Layers, Tag } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import { useWordSearchSummary } from "../../hooks/useWordSearchQueries"
import { LevelsAheadAlert } from "./levels-ahead-alert"

export function WordSearchKpis() {
  const { t } = useTranslation()
  const { data, isLoading } = useWordSearchSummary()

  return (
    <div className="flex flex-col gap-4">
      <StatCardsGrid isLoading={isLoading || !data} skeletonCount={4}>
        <StatCard
          icon={Globe}
          label={t("word_search.kpis.worlds")}
          value={data?.worlds_published ?? 0}
          note={data ? t("word_search.kpis.worlds_hint", { count: data.worlds_draft }) : undefined}
        />
        <StatCard
          icon={Layers}
          label={t("word_search.kpis.levels")}
          value={data?.curated_levels ?? 0}
          note={data ? t("word_search.kpis.levels_hint", { count: data.draft_levels }) : undefined}
        />
        <StatCard
          icon={Flag}
          label={t("word_search.kpis.furthest")}
          value={data?.furthest_level ?? 0}
          note={data ? t("word_search.kpis.players", { count: data.players }) : undefined}
        />
        <StatCard
          icon={Tag}
          label={t("word_search.kpis.themes")}
          value={data?.themes_active ?? 0}
          note={data ? t("word_search.kpis.themes_hint", { count: data.auto_levels }) : undefined}
        />
      </StatCardsGrid>
      {data && <LevelsAheadAlert summary={data} />}
    </div>
  )
}
