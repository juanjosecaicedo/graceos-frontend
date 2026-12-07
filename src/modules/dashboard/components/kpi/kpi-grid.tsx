import { Skeleton } from "@/components/ui/skeleton"
import type { Root } from "@/types/statistics"
import { useKpis } from "../../hooks/useKpis"
import { KpiCard } from "./kpi-card"

export function KpiGrid({ stats, custom }: { stats?: Root["data"]; custom: boolean }) {
  const cards = useKpis(stats, custom)

  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3">
      {cards.length === 0
        ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-[122px] rounded-[14px]" />)
        : cards.map(({ key, ...card }) => <KpiCard key={key} {...card} />)}
    </div>
  )
}
