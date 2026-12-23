"use client"

import type { LucideIcon } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"

export interface GameKpi {
  label: string
  value: string | number
  hint?: string
  icon?: LucideIcon
}

export function GameKpis({ items, isLoading }: { items: GameKpi[]; isLoading?: boolean }) {
  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={items.length || 4}>
      {items.map((item) => (
        <StatCard
          key={item.label}
          icon={item.icon}
          label={item.label}
          value={item.value}
          note={item.hint}
        />
      ))}
    </StatCardsGrid>
  )
}
