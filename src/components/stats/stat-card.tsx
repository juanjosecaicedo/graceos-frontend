import type { ReactNode } from "react"
import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { STAT_CARD_TONE_CLASS, type StatCardTone, type StatDelta } from "./stat-delta"
import { StatCardFooter, type StatCardAction } from "./stat-card-footer"
import { StatSparkline } from "./stat-sparkline"

export type { StatCardAction }

export interface StatCardProps {
  label: string
  value: ReactNode
  icon?: LucideIcon
  delta?: StatDelta
  highlight?: string
  note?: ReactNode
  series?: number[]
  href?: string
  onClick?: () => void
  action?: StatCardAction
  tone?: StatCardTone
  valueClassName?: string
  className?: string
}

const BASE_CLASS =
  "flex min-w-0 flex-col justify-between gap-2 rounded-[14px] border bg-card px-3.5 py-3 text-left transition hover:border-primary/30 hover:shadow-sm sm:gap-2.5 sm:px-[18px] sm:py-4"

export function StatCard({
  label,
  value,
  icon: Icon,
  delta,
  highlight,
  note,
  series,
  href,
  onClick,
  action,
  tone = "default",
  valueClassName,
  className,
}: StatCardProps) {
  const toneClass = STAT_CARD_TONE_CLASS[tone]

  const content = (
    <>
      <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground sm:text-[13px]">
        {Icon && <Icon className="size-3.5 shrink-0 sm:size-[15px]" aria-hidden="true" />}
        <span className="truncate">{label}</span>
      </span>

      <span className="flex min-w-0 items-end justify-between gap-2 sm:gap-3">
        <span
          className={cn(
            "min-w-0 truncate text-2xl leading-none font-semibold tracking-tight tabular-nums sm:text-[30px]",
            tone !== "default" && toneClass,
            valueClassName
          )}
        >
          {value}
        </span>
        {series && series.length >= 2 && <StatSparkline values={series} />}
      </span>

      <StatCardFooter delta={delta} highlight={highlight} note={note} action={action} tone={tone} />
    </>
  )

  if (href) {
    return (
      <Link href={href} className={cn(BASE_CLASS, className)}>
        {content}
      </Link>
    )
  }

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cn(BASE_CLASS, "cursor-pointer", className)}>
        {content}
      </button>
    )
  }

  return <div className={cn(BASE_CLASS, className)}>{content}</div>
}
