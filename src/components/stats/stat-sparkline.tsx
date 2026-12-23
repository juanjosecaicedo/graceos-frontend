export function StatSparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const span = Math.max(...values) - min || 1
  const path = values
    .map(
      (v, i) =>
        `${i ? "L" : "M"}${((i / (values.length - 1)) * 80).toFixed(1)} ${(30 - ((v - min) / span) * 28).toFixed(1)}`
    )
    .join(" ")

  return (
    <svg
      viewBox="0 0 80 32"
      className="h-7 w-14 shrink-0 overflow-visible sm:h-8 sm:w-20"
      aria-hidden="true"
    >
      <path
        d={path}
        fill="none"
        stroke="var(--primary)"
        strokeWidth="1.75"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  )
}
