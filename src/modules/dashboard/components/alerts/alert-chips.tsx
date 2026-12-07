"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { cn } from "cn"
import { useAuth } from "@/context/auth-context"
import { useTranslation } from "@/context/i18n-context"
import { PERMISSIONS } from "@/lib/permissions"
import { useDashboardAlerts } from "../../hooks/useDashboardData"

export function AlertChips({ churchId }: { churchId?: number }) {
  const { t, locale } = useTranslation()
  const { hasPermission } = useAuth()
  const { data } = useDashboardAlerts(churchId)
  const counts = data?.data
  if (!counts) return null

  const alerts = [
    { text: "pending_appointments", cta: "review", href: "/appointments", count: counts.pending_appointments, dot: "bg-[oklch(0.7_0.16_70)]", permission: "view_appointments" },
    { text: "low_spiritual", cta: "view_list", href: "/spiritual-tracking", count: counts.low_spiritual_level, dot: "bg-[oklch(0.6_0.2_27)]", permission: PERMISSIONS.SPIRITUAL_TRACKING.VIEW },
    { text: "visitors_unfollowed", cta: "assign", href: "/members/visitors", count: counts.unfollowed_visitors, dot: "bg-[oklch(0.62_0.13_240)]", permission: PERMISSIONS.MEMBERS.VIEW },
  ].filter((alert) => alert.count > 0 && hasPermission(alert.permission))

  if (alerts.length === 0) return null

  return (
    <div className="flex flex-wrap gap-2">
      {alerts.map((alert) => (
        <Link
          key={alert.text}
          href={`/${locale}${alert.href}`}
          className="flex min-h-11 flex-[1_1_240px] items-center gap-2.5 rounded-xl border bg-card px-3.5 py-2.5 transition-colors hover:border-primary/30"
        >
          <span className={cn("size-2 shrink-0 rounded-full", alert.dot)} />
          <span className="flex-1 text-[13px]">
            <strong className="font-semibold tabular-nums">{alert.count}</strong> {t(`dashboard.alerts.${alert.text}`)}
          </span>
          <span className="flex items-center gap-1 text-xs font-medium whitespace-nowrap text-primary">
            {t(`dashboard.alerts.cta.${alert.cta}`)}
            <ArrowRight className="size-3" />
          </span>
        </Link>
      ))}
    </div>
  )
}
