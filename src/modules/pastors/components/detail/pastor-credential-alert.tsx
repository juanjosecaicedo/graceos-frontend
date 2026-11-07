"use client"

import { AlertTriangle, ShieldAlert } from "lucide-react"
import { useTranslation } from "@/context/i18n-context"

export function PastorCredentialAlert({ expiryDate }: { expiryDate: string | null }) {
  const { t, locale } = useTranslation()
  if (!expiryDate) return null
  const date = new Date(expiryDate)
  const today = new Date()
  const isExpired = date < today
  const isSoon = date <= new Date(today.getTime() + 30 * 86400000) && !isExpired
  if (!isExpired && !isSoon) return null

  const formatted = date.toLocaleDateString(locale === "en" ? "en-US" : "es-CO")
  const message = isExpired
    ? t("pastors.detail.credential_expired").replace("{date}", formatted)
    : t("pastors.detail.credential_expiring")
        .replace("{date}", formatted)
        .replace("{days}", String(Math.ceil((date.getTime() - today.getTime()) / 86400000)))

  return (
    <div
      className={`flex items-center gap-2.5 rounded-xl p-3.5 border text-xs font-medium ${
        isExpired
          ? "bg-destructive/10 text-destructive border-destructive/30"
          : "bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
      }`}
    >
      {isExpired ? <ShieldAlert className="size-4 shrink-0" /> : <AlertTriangle className="size-4 shrink-0" />}
      <span>{message}</span>
    </div>
  )
}

