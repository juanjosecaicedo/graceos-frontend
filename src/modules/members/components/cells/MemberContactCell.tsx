import { Mail, Phone } from "lucide-react"
import type { MemberResource } from "@/modules/members/types/members"

interface MemberContactCellProps {
  attrs: MemberResource["attributes"]
}

export const MemberContactCell = ({ attrs }: MemberContactCellProps) => {
  const hasContact = attrs.email || attrs.phone

  if (!hasContact) {
    return <span className="text-xs text-muted-foreground italic">—</span>
  }

  return (
    <div className="flex flex-col gap-1">
      {attrs.email && (
        <div className="flex items-center gap-1.5 text-xs text-foreground font-medium">
          <Mail className="size-3 shrink-0 text-muted-foreground" />
          <span className="truncate max-w-[180px]">{attrs.email}</span>
        </div>
      )}
      {attrs.phone && (
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Phone className="size-3 shrink-0 text-muted-foreground/70" />
          <span>{attrs.phone}</span>
        </div>
      )}
    </div>
  )
}

