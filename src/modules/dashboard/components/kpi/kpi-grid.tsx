import { StatCardsGrid } from "@/components/stats"
import type { Root } from "@/types/statistics"
import { useKpis } from "../../hooks/useKpis"
import { KpiCard } from "./kpi-card"

export function KpiGrid({ stats, custom }: { stats?: Root["data"]; custom: boolean }) {
  const cards = useKpis(stats, custom)

  return (
    <StatCardsGrid isLoading={cards.length === 0} skeletonCount={4}>
      {cards.map(({ key, ...card }) => (
        <KpiCard key={key} {...card} />
      ))}
    </StatCardsGrid>
  )
}
