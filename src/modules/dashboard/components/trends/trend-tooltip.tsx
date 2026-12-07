interface Props {
  active?: boolean
  label?: string | number
  payload?: { name?: string | number; value?: unknown; color?: string }[]
  format: (value: number) => string
}

export function TrendTooltip({ active, label, payload, format }: Props) {
  if (!active || !payload?.length) return null

  return (
    <div className="rounded-lg bg-[oklch(0.2_0.005_150)] px-3 py-2 text-xs text-white shadow-lg">
      <p className="mb-1 font-medium">{label}</p>
      {payload.map((item) => (
        <p key={item.name} className="flex items-center gap-2 tabular-nums">
          <span className="size-2 rounded-full" style={{ background: item.color }} />
          {item.name}: {format(Number(item.value))}
        </p>
      ))}
    </div>
  )
}
