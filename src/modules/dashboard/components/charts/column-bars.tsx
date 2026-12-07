import { cn } from "cn"

export interface Column {
  label: string
  value: number
  highlight?: boolean
}

export function ColumnBars({ data }: { data: Column[] }) {
  const max = Math.max(1, ...data.map((column) => column.value))

  return (
    <ul className="flex h-[180px] items-end gap-1.5">
      {data.map((column, index) => (
        <li key={index} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
          <span className="text-xs font-semibold tabular-nums">{column.value}</span>
          <span
            className={cn(
              "w-full max-w-9 rounded-t-md",
              column.highlight ? "bg-primary" : "bg-[oklch(0.86_0.06_150)] dark:bg-primary/35",
            )}
            style={{ height: `${Math.max(2, (column.value / max) * 130)}px` }}
          />
          <span className="text-xs text-muted-foreground">{column.label}</span>
        </li>
      ))}
    </ul>
  )
}
