import type { ReactNode } from "react"
import { Minus, TrendingDown, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { STAT_CARD_TONE_CLASS, STAT_TONE_CLASS, type StatCardTone, type StatDelta } from "./stat-delta"

export interface StatCardAction {
  label: string
  onClick: () => void
}

interface StatCardFooterProps {
  delta?: StatDelta
  highlight?: string
  note?: ReactNode
  action?: StatCardAction
  tone: StatCardTone
}

const TREND_ICON = { up: TrendingUp, down: TrendingDown, neutral: Minus }

export function StatCardFooter({ delta, highlight, note, action, tone }: StatCardFooterProps) {
  if (!delta && !highlight && !note && !action) return null
  const Trend = delta ? TREND_ICON[delta.tone] : null
  const toneClass = STAT_CARD_TONE_CLASS[tone]

  return (
    <span className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] sm:text-xs">
      <span className={cn("flex min-w-0 items-center gap-1", delta ? STAT_TONE_CLASS[delta.tone] : "text-muted-foreground")}>
        {delta && Trend && <Trend className="size-3 shrink-0 sm:size-[13px]" aria-hidden="true" />}
        {delta && <span className="shrink-0 font-semibold tabular-nums">{delta.text}</span>}
        {!delta && highlight && (
          <span className={cn("shrink-0 font-semibold tabular-nums", tone !== "default" ? toneClass : "text-foreground")}>
            {highlight}
          </span>
        )}
        {note && <span className="truncate text-muted-foreground">{note}</span>}
      </span>
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="shrink-0 font-medium text-primary hover:underline cursor-pointer"
        >
          {action.label}
        </button>
      )}
    </span>
  )
}
