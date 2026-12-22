import Link from "next/link"
import { addDays, format } from "date-fns"
import UserAvatar from "@/components/user-avatar"
import { useTranslation } from "@/context/i18n-context"
import type { MemberBirthdayAttributes } from "@/modules/members/types"
import { useDateLocale } from "../../hooks/useClientNow"

export function BirthdayRow({ id, member }: { id: string | number; member: MemberBirthdayAttributes }) {
  const { t, locale } = useTranslation()
  const dateLocale = useDateLocale()
  const days = member.days_until ?? 0
  const date = days === 1
    ? t("dashboard.birthdays.tomorrow")
    : format(addDays(new Date(), days), "EEE d MMM", { locale: dateLocale }).replace(/\./g, "")

  return (
    <li>
      <Link href={`/${locale}/members/${id}`} className="flex min-h-10 items-center gap-2.5 rounded-lg py-1 hover:bg-muted/50">
        <UserAvatar name={member.full_name} avatar={member.avatar_url} color={member.color} className="size-8" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-medium">{member.full_name}</span>
          <span className="block text-xs text-muted-foreground">
            {t("dashboard.birthdays.turns", { age: member.age_turning ?? member.years_old })}
          </span>
        </span>
        <span className="text-xs whitespace-nowrap text-muted-foreground">{date}</span>
      </Link>
    </li>
  )
}
