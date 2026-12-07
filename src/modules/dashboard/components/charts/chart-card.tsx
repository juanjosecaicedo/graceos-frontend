import type { ReactNode } from "react"

interface Props {
  title: string
  subtitle: string
  total?: string
  children: ReactNode
}

export function ChartCard({ title, subtitle, total, children }: Props) {
  return (
    <section className="flex min-w-0 flex-col gap-4 rounded-[14px] border bg-card p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold">{title}</h2>
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        </div>
        {total && <span className="text-[22px] font-semibold tabular-nums">{total}</span>}
      </div>
      <div className="flex min-h-[180px] flex-1 flex-col justify-end">{children}</div>
    </section>
  )
}
