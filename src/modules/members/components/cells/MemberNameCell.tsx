import { Badge } from "@/components/ui/badge"
import { Calendar } from "lucide-react"
import UserAvatar from "@/components/user-avatar"
import type { TFunction } from "@/context/i18n-context"
import type { MemberResource } from "@/modules/members/types/members"

interface MemberNameCellProps {
  attrs: MemberResource["attributes"]
  t: TFunction
}

export const MemberNameCell = ({ attrs, t }: MemberNameCellProps) => {
  return (
    <div className="flex items-center gap-3 py-1">
      <UserAvatar
        name={attrs.full_name}
        color={attrs.color}
        avatar={attrs.avatar_url ?? undefined}
        className="size-9 shrink-0"
      />
      <div className="flex flex-col gap-0.5 min-w-0">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-semibold text-sm text-foreground text-nowrap">
            {attrs.full_name}
          </span>
          {attrs.is_pastor && (
            <Badge className="bg-purple-600 text-white text-[10px] py-0 px-1.5 h-4 font-medium border-0">
              Pastor
            </Badge>
          )}
        </div>
        {attrs.membership_date && (
          <div className="text-xs text-muted-foreground flex items-center gap-1 text-nowrap">
            <Calendar className="size-3 shrink-0 text-muted-foreground/70" />
            <span>
              {t("members.columns.member_since", { date: attrs.membership_date })}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

