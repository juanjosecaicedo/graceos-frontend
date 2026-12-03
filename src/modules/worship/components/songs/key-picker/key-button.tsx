import { cn } from "@/lib/utils"
import { prettyKey } from "./key-layout"

interface KeyButtonProps {
  value: string
  selected: boolean
  natural: boolean
  onSelect: () => void
}

export function KeyButton({ value, selected, natural, onSelect }: KeyButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "rounded-lg border text-sm font-semibold transition-all outline-none",
        "focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-95",
        natural ? "h-11 bg-background shadow-xs" : "h-8 bg-muted/60 text-xs text-muted-foreground",
        selected
          ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/30"
          : "hover:border-primary/50 hover:bg-primary/10 hover:text-foreground"
      )}
    >
      {prettyKey(value)}
    </button>
  )
}
