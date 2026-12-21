import { cn } from "@/lib/utils"

interface DistrictChipProps {
  label: string
  count: number
  active: boolean
  dot?: string
  onClick: () => void
}

export function DistrictChip({ label, count, active, dot, onClick }: DistrictChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/50",
        active ? "border-foreground bg-foreground text-background" : "bg-background hover:bg-muted",
      )}
    >
      {dot && <span className={cn("size-2 rounded-full", dot)} aria-hidden />}
      {label}
      <span className={cn("text-xs", active ? "text-background/70" : "text-muted-foreground")}>{count}</span>
    </button>
  )
}
