import { cn } from "cn"

interface Props<T extends string> {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
  label: string
  ghost?: boolean
}

export function Segmented<T extends string>({ value, options, onChange, label, ghost }: Props<T>) {
  return (
    <div role="group" aria-label={label} className={cn("flex flex-wrap gap-0.5 rounded-[10px]", !ghost && "border bg-card p-0.5")}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn(
            "h-10 rounded-[9px] px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground sm:h-8",
            value === option.value && "bg-muted text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}
