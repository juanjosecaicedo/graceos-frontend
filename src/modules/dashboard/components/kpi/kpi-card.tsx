import Link from "next/link"
import { Minus, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react"
import { cn } from "cn"
import { TONE_CLASS, type Delta } from "../../utils/delta"
import { Sparkline } from "./sparkline"

export interface Kpi {
  key: string
  icon: LucideIcon
  label: string
  value: string
  delta: Delta
  note: string
  series: number[]
  href: string
}

const TREND_ICON = { up: TrendingUp, down: TrendingDown, neutral: Minus }

export function KpiCard({ icon: Icon, label, value, delta, note, series, href }: Omit<Kpi, "key">) {
  const Trend = TREND_ICON[delta.tone]

  return (
    <Link
      href={href}
      className="flex flex-col gap-2.5 rounded-[14px] border bg-card px-[18px] py-4 transition hover:border-primary/30 hover:shadow-sm"
    >
      <span className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
        <Icon className="size-[15px]" />
        {label}
      </span>
      <span className="flex items-end justify-between gap-3">
        <span className="text-[30px] leading-none font-semibold tracking-tight tabular-nums">{value}</span>
        <Sparkline values={series} />
      </span>
      <span className={cn("flex items-center gap-1 text-xs", TONE_CLASS[delta.tone])}>
        <Trend className="size-[13px]" />
        <span className="font-semibold tabular-nums">{delta.text}</span>
        <span className="text-muted-foreground">{note}</span>
      </span>
    </Link>
  )
}
