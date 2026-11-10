import { Badge } from "@/components/ui/badge"
import { CheckCircle2 } from "lucide-react"
import type { TFunction } from "@/context/i18n-context"

interface MemberBaptismBadgeProps {
  baptized?: boolean | null
  baptismDate?: string | null
  t: TFunction
}

export const MemberBaptismBadge = ({ baptized, baptismDate, t }: MemberBaptismBadgeProps) => {
  return (
    <div className="flex flex-col gap-0.5 items-start">
      {baptized ? (
        <Badge
          variant="outline"
          className="text-[11px] py-0.5 px-2 bg-blue-500/10 text-blue-600 border-blue-500/20 font-medium text-nowrap"
        >
          <CheckCircle2 className="size-3 mr-1 text-blue-600 inline-block" />
          {t("members.columns.baptized")}
        </Badge>
      ) : (
        <Badge
          variant="outline"
          className="text-[11px] py-0.5 px-2 text-muted-foreground border-border font-normal text-nowrap"
        >
          {t("members.columns.not_baptized")}
        </Badge>
      )}
      {baptized && baptismDate && (
        <span className="text-[10px] text-muted-foreground text-nowrap">
          {baptismDate}
        </span>
      )}
    </div>
  )
}

