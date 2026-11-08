"use client"

interface Props {
  icon: React.ReactNode
  label: string
  value?: string | null
  href?: string
}

export function EmployeeInfoRow({ icon, label, value, href }: Props) {
  if (!value) return null
  const external = href?.startsWith("http")
  return (
    <div className="flex items-start gap-2.5 text-xs">
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div className="flex flex-col min-w-0">
        <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">{label}</span>
        {href ? (
          <a
            href={href}
            target={external ? "_blank" : undefined}
            rel={external ? "noopener noreferrer" : undefined}
            className="text-foreground hover:underline font-medium break-all"
          >
            {value}
          </a>
        ) : (
          <span className="text-foreground font-medium break-all">{value}</span>
        )}
      </div>
    </div>
  )
}

