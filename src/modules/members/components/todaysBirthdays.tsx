'use client'

import { useEffect, useId, useState } from 'react'
import { Input } from "@/components/ui/input";
import { Label } from '@/components/ui/label'
import { useBirthdays } from "@/modules/members/hooks/useMembersQueries";
import { format } from "date-fns";
import { ChurchBirthdayGroup } from "@/modules/members/types";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import confetti from "canvas-confetti"

import { useTranslation } from "@/context/i18n-context"

export default function TodaysBirthdays() {
  const { t } = useTranslation()
  const id = useId()
  const currentDate = format(new Date(), 'yyyy-MM-dd')
  const [today, setToday] = useState(currentDate)

  const { data, isLoading, isError, error, isFetching } = useBirthdays(today)

  const showConfetti = () => {
    const duration = 5 * 1000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 }
    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min

    const interval = window.setInterval(() => {
      const timeLeft = animationEnd - Date.now()
      if (timeLeft <= 0) {
        return clearInterval(interval)
      }
      const particleCount = 50 * (timeLeft / duration)
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      })
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      })
    }, 250)
  }

  useEffect(() => {
    if (data && data.length > 0) {
      showConfetti()
    }
  }, [data]);


  if ((!data || !data.length) && today === currentDate) {
    return (
      <></>
    )
  }

  return (
    <div className="relative rounded-lg shadow-sm p-[1px]">
      <div
        className="absolute inset-0 rounded-lg bg-[length:400%_400%] bg-gradient-to-r from-green-400 via-blue-500 to-purple-600 animate-gradient-border">
      </div>

      <div className="relative p-6 bg-white rounded-[7px] h-full w-full">
        <h2 className="text-2xl font-bold tracking-tight mb-5">{t("dashboard.birthdays.title")}</h2>
        <div className='w-full max-w-xs space-y-2'>
          <div className="relative">
            <Label htmlFor={id}>{t("dashboard.birthdays.view_by_date")}</Label>
            <Input defaultValue={today} id={id} type="date" onChange={(e) => setToday(e.target.value)} />
          </div>
        </div>
        <hr className="my-5" />
        <div className="">
          {isLoading || isFetching ? (
            <div className="text-sm text-muted-foreground">{t("dashboard.birthdays.loading")}</div>
          ) : isError ? (
            <div
              className="text-sm text-red-600">{(error as any)?.message || t("dashboard.birthdays.error")}</div>
          ) : !data || data.length === 0 ? (
            <div className="text-sm text-muted-foreground">{t("dashboard.birthdays.no_birthdays")}</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 items-start gap-5">
              {data.map((group: ChurchBirthdayGroup) => (
                <div key={group.church.id} className="border rounded-lg">
                  <div className="px-4 py-3 bg-gray-50 border-b rounded-t-lg flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold">{group.church.name}</h3>
                      <p className="text-xs text-muted-foreground">{group.church.city} • {group.church.email}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{t("dashboard.birthdays.birthday_count", { count: group.members.length })}</span>
                  </div>
                  <ul className="divide-y">
                    {group.members.map(member => (
                      <li key={member.id} className="px-4 py-3 flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback style={{
                            backgroundColor: member.color || "#ccc",
                          }}>
                            {member.first_name[0]}
                            {member.last_name[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <p className="font-medium leading-tight">
                            {member.first_name} {member.last_name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {t("dashboard.birthdays.age_celebration", { age: member.age, date: member.birth_date })}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
