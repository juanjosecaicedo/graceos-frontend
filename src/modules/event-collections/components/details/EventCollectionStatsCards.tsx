"use client"

import { Plus, ShoppingCart, Wallet } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import type { TFunction } from "@/context/i18n-context"
import { formatPrice } from "@/lib/utils"
import type { EventCollectionAttributes, EventCollectionStats } from "../../types"

interface EventCollectionStatsCardsProps {
  attrs: EventCollectionAttributes
  stats?: EventCollectionStats
  t: TFunction
}

export function EventCollectionStatsCards({ attrs, stats, t }: EventCollectionStatsCardsProps) {
  return (
    <StatCardsGrid skeletonCount={3}>
      <StatCard
        icon={Wallet}
        label={t("eventCollections.details.collection_goal")}
        value={formatPrice(parseFloat(attrs.total_amount))}
        valueClassName="text-2xl"
        note={
          attrs.allow_installments > 1
            ? t("eventCollections.details.up_to_installments", { count: attrs.allow_installments })
            : undefined
        }
      />
      <StatCard
        icon={Plus}
        label={t("eventCollections.details.total_collected")}
        value={formatPrice(stats?.collected_amount ?? attrs.collected_amount ?? 0)}
        tone="positive"
        valueClassName="text-2xl"
        note={t("eventCollections.details.contributions")}
      />
      <StatCard
        icon={ShoppingCart}
        label={t("eventCollections.details.sales_income")}
        value={formatPrice(stats?.sales_revenue ?? 0)}
        valueClassName="text-2xl"
        note={t("eventCollections.details.items_sold")}
      />
    </StatCardsGrid>
  )
}
