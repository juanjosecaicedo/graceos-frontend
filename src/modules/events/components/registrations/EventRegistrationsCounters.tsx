"use client"

import { CheckCircle2, Clock, DollarSign, Users } from "lucide-react"
import { StatCard, StatCardsGrid } from "@/components/stats"

interface RegistrationsCountersData {
  consumed: number
  maxCap: number
  capacityPercentage: number
  pendingCount: number
  attendedCount: number
  totalCollected: number
}

export function EventRegistrationsCounters({
  counters,
  t,
}: {
  counters: RegistrationsCountersData
  t: (key: string) => string
}) {
  return (
    <StatCardsGrid skeletonCount={4}>
      <StatCard
        icon={Users}
        label={t("events.registrations.capacity_occupancy")}
        value={counters.maxCap > 0 ? `${counters.consumed} / ${counters.maxCap}` : counters.consumed}
        highlight={counters.maxCap > 0 ? `${counters.capacityPercentage}%` : undefined}
        note={
          counters.maxCap > 0
            ? t("events.registrations.capacity_consumed")
            : t("events.registrations.no_capacity_limit")
        }
      />
      <StatCard
        icon={Clock}
        label={t("events.registrations.pending_registrations")}
        value={counters.pendingCount}
        tone={counters.pendingCount > 0 ? "warning" : "default"}
        note={t("events.registrations.pending_desc")}
      />
      <StatCard
        icon={CheckCircle2}
        label={t("events.registrations.confirmed_attendance")}
        value={counters.attendedCount}
        tone="positive"
        note={t("events.registrations.confirmed_desc")}
      />
      <StatCard
        icon={DollarSign}
        label={t("events.registrations.total_collected")}
        value={`$${counters.totalCollected.toLocaleString("es-CO", { minimumFractionDigits: 2 })}`}
        tone="positive"
        valueClassName="text-2xl"
        note={t("events.registrations.collected_desc")}
      />
    </StatCardsGrid>
  )
}
