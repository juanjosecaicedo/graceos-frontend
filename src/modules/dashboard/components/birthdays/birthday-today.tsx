import { Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import UserAvatar from "@/components/user-avatar"
import { useTranslation } from "@/context/i18n-context"
import type { MemberBirthdayAttributes } from "@/modules/members/types"
import { greetHref } from "../../utils/greet"

export function BirthdayToday({ member }: { member: MemberBirthdayAttributes }) {
  const { t } = useTranslation()
  const href = greetHref(member, t("dashboard.birthdays.greeting_message", { name: member.first_name }))

  return (
    <div className="flex items-center gap-3 rounded-[10px] bg-primary/[0.07] p-3">
      <UserAvatar name={member.full_name} avatar={member.avatar_url} color={member.color || "var(--primary)"} className="size-10" />
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold text-primary uppercase">{t("dashboard.birthdays.today_label")}</p>
        <p className="truncate text-sm font-semibold">{member.full_name}</p>
        <p className="text-xs text-muted-foreground">
          {t("dashboard.birthdays.turns", { age: member.age_turning ?? member.years_old })}
        </p>
      </div>
      {href && (
        <Button variant="outline" size="sm" asChild className="h-10 gap-1.5 sm:h-8">
          <a href={href} target="_blank" rel="noreferrer">
            <Send className="size-3.5" />
            {t("dashboard.birthdays.greet")}
          </a>
        </Button>
      )}
    </div>
  )
}
