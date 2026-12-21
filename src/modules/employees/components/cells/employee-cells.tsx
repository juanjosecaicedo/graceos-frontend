"use client"

import { DollarSign } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import UserAvatar from "@/components/user-avatar"
import type { TFunction } from "@/context/i18n-context"
import { EmployeeResource } from "@/modules/employees/types"

const CONTRACT_VARIANTS: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  expired: "destructive",
  terminated: "outline",
  pending: "secondary",
}

export function EmployeeMemberCell({ employee }: { employee: EmployeeResource }) {
  const member = employee.attributes.member?.data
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

export function EmployeeContractCell({
  employee,
  t,
  locale,
}: {
  employee: EmployeeResource
  t: TFunction
  locale?: string
}) {
  const contract = employee.attributes.active_contract
  if (!contract) {
    return <span className="text-xs text-muted-foreground font-mono">{t("employees.columns.no_contract")}</span>
  }
  const { status, salary, salary_currency } = contract.data.attributes
  const dateLocale = locale === "en" ? "en-US" : "es-CO"

  return (
    <div className="flex flex-col gap-1 items-start">
      <Badge variant={CONTRACT_VARIANTS[status] ?? "outline"} className="text-[11px] font-mono">
        {t(`contracts.statuses.${status}`)}
      </Badge>
      {salary && (
        <span className="text-[11px] text-muted-foreground font-mono flex items-center gap-0.5">
          <DollarSign className="size-3 text-emerald-500" />
          {Number(salary).toLocaleString(dateLocale)} {salary_currency || "COP"}
        </span>
      )}
    </div>
  )
}

