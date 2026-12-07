"use client"

import { useEffect } from "react"
import Link from "next/link"
import { Cake } from "lucide-react"
import { useAuth } from "@/context/auth-context"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"
import { useBirthdays } from "@/modules/members/hooks/useMembersQueries"
import { launchBirthdayConfetti } from "../../utils/confetti"
import { BirthdayRow } from "./birthday-row"
import { BirthdayToday } from "./birthday-today"

export function BirthdaysCard({ churchId }: { churchId?: number }) {
  const { t, locale } = useTranslation()
  const { hasPermission } = useAuth()
  const allowed = hasPermission(PERMISSIONS.MEMBERS.VIEW)
  const { data } = useBirthdays(churchId, { enabled: allowed })
  const members = data?.data ?? []
  const today = members.filter((item) => item.attributes.is_today)
  const upcoming = members.filter((item) => !item.attributes.is_today)

  useEffect(() => {
    if (data?.data?.some((item) => item.attributes.is_today)) launchBirthdayConfetti()
  }, [data])

  if (!allowed) return null

  return (
    <section className="flex min-w-0 flex-[1_1_300px] flex-col gap-3 rounded-[14px] border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-[15px] font-semibold">
          <Cake className="size-4 text-muted-foreground" />
          {t("dashboard.birthdays.heading")}
        </h2>
        <Link href={`/${locale}/members`} className="text-xs font-medium text-primary">{t("dashboard.birthdays.view_all")}</Link>
      </div>
      {today.map((item) => <BirthdayToday key={item.id} member={item.attributes} />)}
      {upcoming.length > 0 && (
        <>
          <p className="text-xs text-muted-foreground">{t("dashboard.birthdays.next_7_days")}</p>
          <ul className="flex max-h-[300px] flex-col gap-1 overflow-y-auto">
            {upcoming.map((item) => <BirthdayRow key={item.id} id={item.id} member={item.attributes} />)}
          </ul>
        </>
      )}
      {data && members.length === 0 && <p className="text-[13px] text-muted-foreground">{t("dashboard.birthdays.none")}</p>}
    </section>
  )
}
