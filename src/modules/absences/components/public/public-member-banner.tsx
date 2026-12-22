"use client"

import { CreditCard, LogOut, Mail, Phone, Sparkles } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import UserAvatar from "@/components/user-avatar"
import { useTranslation } from "@/context/i18n-context"
import type { MemberLookupData } from "@/modules/members/api-client/members"
import type { VacationBalance } from "../../types"

interface Props {
  member: MemberLookupData
  isStaff: boolean
  balance?: VacationBalance
  onLogout: () => void
}

export function PublicMemberBanner({ member, isStaff, balance, onLogout }: Props) {
  const { t } = useTranslation()
  const name = member.full_name || `${member.first_name} ${member.last_name}`

  return (
    <div className="p-5 rounded-2xl border bg-gradient-to-r from-primary/5 via-muted/30 to-background flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="flex items-start sm:items-center gap-4">
        <UserAvatar name={name} color={member.color ?? undefined} avatar={member.avatar_url ?? undefined} className="size-12 font-bold text-base shadow-inner shrink-0" />
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-lg text-foreground">{name}</h3>
            {member.is_pastor && <Badge variant="outline" className="border-primary/40 text-primary text-xs">{t("absences.pastor")}</Badge>}
            {member.is_employee && <Badge variant="outline" className="border-secondary/60 text-secondary-foreground text-xs">{t("absences.employee")}</Badge>}
            {!isStaff && <Badge variant="outline" className="border-muted-foreground/30 text-muted-foreground text-xs">{t("absences.public.member_badge")}</Badge>}
          </div>
          <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1 flex-wrap">
            <span className="flex items-center gap-1"><CreditCard className="h-3.5 w-3.5" />{member.document_number}</span>
            {member.email && <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" />{member.email}</span>}
            {member.phone && <span className="flex items-center gap-1"><Phone className="h-3.5 w-3.5" />{member.phone}</span>}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 self-end md:self-center">
        {isStaff && balance && balance.remaining_days > 0 && (
          <div className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-1.5 font-medium">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            <span>{t("absences.public.vacation_days_left", { count: balance.remaining_days }).replace("{count}", String(balance.remaining_days))}</span>
          </div>
        )}
        <Button variant="ghost" size="sm" onClick={onLogout} className="text-xs text-muted-foreground hover:text-destructive">
          <LogOut className="h-3.5 w-3.5 mr-1" />
          {t("absences.public.logout")}
        </Button>
      </div>
    </div>
  )
}

