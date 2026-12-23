"use client"

import { Baby, Home, LogOut } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"
import { useTranslation } from "@/context/i18n-context"
import type { KidsCheckinLive } from "../../types"

export function LiveStats({ live, isLoading }: { live?: KidsCheckinLive; isLoading: boolean }) {
  const { t } = useTranslation()

  return (
    <StatCardsGrid isLoading={isLoading} skeletonCount={3}>
      <StatCard icon={Baby} label={t("kids_checkin.live.stats.in_rooms")} value={live?.in_rooms ?? 0} />
      <StatCard icon={Home} label={t("kids_checkin.live.stats.families")} value={live?.families ?? 0} />
      <StatCard icon={LogOut} label={t("kids_checkin.live.stats.checked_out")} value={live?.checked_out ?? 0} />
    </StatCardsGrid>
  )
}
