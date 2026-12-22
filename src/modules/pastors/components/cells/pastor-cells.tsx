"use client"

import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import UserAvatar from "@/components/user-avatar"
import type { TFunction } from "@/context/i18n-context"
import { PastorResource } from "@/modules/pastors/types"

const CONTRACT_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  expired: "destructive",
  terminated: "outline",
  pending: "secondary",
}

export function PastorMemberCell({ pastor }: { pastor: PastorResource }) {
  const member = pastor.attributes.member?.data
  const fullName = member?.full_name ?? `${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim()
  const color = member?.color ?? "#94a3b8"
  const avatarUrl = (member as { avatar?: string; avatar_url?: string | null } | undefined)?.avatar_url
    ?? (member as { avatar?: string } | undefined)?.avatar

  return (
    <div className="flex items-center gap-3">
      <UserAvatar name={fullName} avatar={avatarUrl} color={color} className="size-9 font-semibold text-xs shrink-0" />
      <div className="flex flex-col min-w-0">
        <span className="font-semibold text-xs text-foreground truncate">{fullName || "—"}</span>
        <span className="text-[11px] text-muted-foreground truncate">{member?.email ?? "—"}</span>
      </div>
    </div>
  )
}

export function PastorContractCell({ pastor, t }: { pastor: PastorResource; t: TFunction }) {
  const contract = pastor.attributes.active_contract
  if (!contract) {
    return <span className="text-xs text-muted-foreground font-mono">{t("pastors.columns.no_contract")}</span>
  }
  const status = contract.data.attributes.status
  return (
    <Badge variant={CONTRACT_VARIANTS[status] ?? "outline"} className="text-[11px] font-mono">
      {status === "active"
        ? t("pastors.columns.contract_active")
        : status === "expired"
          ? t("pastors.columns.contract_expired")
          : t(`contracts.statuses.${status}`)}
    </Badge>
  )
}

export function PastorCredentialCell({ expiry, locale }: { expiry: string | null; locale?: string }) {
  if (!expiry) return <span className="text-xs text-muted-foreground font-mono">—</span>
  const date = new Date(expiry)
  const today = new Date()
  const isExpired = date < today
  const isSoon = date <= new Date(today.getTime() + 30 * 86400000) && !isExpired

  return (
    <div className="flex items-center gap-1.5 text-xs font-mono">
      {isExpired ? (
        <ShieldAlert className="size-3.5 text-destructive shrink-0" />
      ) : isSoon ? (
        <AlertTriangle className="size-3.5 text-amber-500 shrink-0" />
      ) : (
        <CheckCircle2 className="size-3.5 text-emerald-500 shrink-0" />
      )}
      <span className={isExpired ? "text-destructive font-semibold" : isSoon ? "text-amber-600 dark:text-amber-400 font-semibold" : "text-muted-foreground"}>
        {date.toLocaleDateString(locale === "en" ? "en-US" : "es-CO", { year: "numeric", month: "short", day: "numeric" })}
      </span>
    </div>
  )
}

