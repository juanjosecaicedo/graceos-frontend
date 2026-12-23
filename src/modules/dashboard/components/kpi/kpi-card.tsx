import type { LucideIcon } from "lucide-react"
import { StatCard, type StatDelta } from "@/components/stats"

export interface Kpi {
  key: string
  icon: LucideIcon
  label: string
  value: string
  delta: StatDelta
  note: string
  series: number[]
  href: string
}

export function KpiCard(props: Omit<Kpi, "key">) {
  return <StatCard {...props} />
}
