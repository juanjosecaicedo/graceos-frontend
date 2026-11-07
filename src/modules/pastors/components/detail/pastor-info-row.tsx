"use client"

import { ExternalLink } from "lucide-react"

interface Props {
  icon: React.ReactNode
  label: string
  value?: string | null
  href?: string
}

export function PastorInfoRow({ icon, label, value, href }: Props) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3">
      <div className="size-8 rounded-lg bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
        {icon}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-mono font-medium text-muted-foreground uppercase tracking-wider">
          {label}
        </p>
        {href ? (
          <a
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel="noopener noreferrer"
            className="text-xs font-semibold text-primary hover:underline break-words flex items-center gap-1"
          >
            <span>{value}</span>
            {href.startsWith("http") && <ExternalLink className="size-3 shrink-0" />}
          </a>
        ) : (
          <p className="text-xs font-semibold text-foreground break-words">{value}</p>
        )}
      </div>
    </div>
  )
}

