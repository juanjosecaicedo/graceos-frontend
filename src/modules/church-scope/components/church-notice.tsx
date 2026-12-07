import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"

interface ChurchNoticeProps {
  icon: LucideIcon
  title: string
  description: string
  children?: ReactNode
}

export function ChurchNotice({ icon: Icon, title, description, children }: ChurchNoticeProps) {
  return (
    <div className="mx-auto mt-12 flex max-w-md flex-col items-center gap-3 rounded-xl border bg-card p-8 text-center">
      <Icon className="size-8 text-primary" />
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">{description}</p>
      {children}
    </div>
  )
}
