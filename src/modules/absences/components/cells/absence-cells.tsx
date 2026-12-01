"use client"

import { Briefcase, Building2, Calendar, Clock, FileText, Palmtree, Stethoscope, UserCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import UserAvatar from "@/components/user-avatar"
import type { TFunction } from "@/context/i18n-context"
import { ABSENCE_CATEGORY_LABELS, AbsenceCategory, AbsenceResource } from "../../types"

const CATEGORY_ICONS: Record<AbsenceCategory, React.ElementType> = { vacation: Palmtree, illness: Stethoscope, other: Clock }
const CATEGORY_COLORS: Record<AbsenceCategory, string> = {
  vacation: "bg-amber-500/10 text-amber-600 border-amber-500/20",
  illness: "bg-rose-500/10 text-rose-600 border-rose-500/20",
  other: "bg-blue-500/10 text-blue-600 border-blue-500/20",
}

export function AbsenceBeneficiaryCell({ absence, t }: { absence: AbsenceResource; t: TFunction }) {
  const a = absence.attributes
  const fullName = a.person_name || `ID #${a.absentable_id}`
  const isEmployee = a.absentable_type.toLowerCase().includes("employee")
  const roleOrPos = a.person_role || (isEmployee ? t("absences.employee") : t("absences.pastor"))
  return (
    <div className="flex items-center gap-3">
      <UserAvatar name={fullName} avatar={a.person_avatar ?? undefined} color={a.person_color ?? undefined} className="size-9 font-semibold text-xs shrink-0" />
      <div className="flex flex-col min-w-0">
        <span className="font-semibold text-xs text-foreground truncate">{fullName}</span>
        <span className="text-[11px] text-muted-foreground truncate flex items-center gap-1">
          {isEmployee ? <Briefcase className="size-3" /> : <UserCheck className="size-3" />}
          {roleOrPos}
        </span>
      </div>
    </div>
  )
}

export function AbsenceCategoryBadge({ category, t }: { category: AbsenceCategory; t: TFunction }) {
  const Icon = CATEGORY_ICONS[category] ?? Clock
  return (
    <Badge variant="outline" className={`font-medium text-xs py-0.5 px-2 gap-1.5 ${CATEGORY_COLORS[category] ?? ""}`}>
      <Icon className="size-3" />
      {t(ABSENCE_CATEGORY_LABELS[category] ?? category)}
    </Badge>
  )
}

export function AbsenceEntityLine({ entity, reason }: { entity: string | null; reason: string | null }) {
  if (entity) {
    return <span className="text-[11px] text-muted-foreground truncate flex items-center gap-1"><Building2 className="size-3 shrink-0" />{entity}</span>
  }
  return reason ? <span className="text-[11px] text-muted-foreground truncate">{reason}</span> : null
}

export function AbsencePeriodCell({ absence, t }: { absence: AbsenceResource; t: TFunction }) {
  const { date, start_date, end_date, days_count, is_paid } = absence.attributes
  const isSingleDay = !end_date || start_date === end_date || Boolean(date)
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-1.5 text-xs text-foreground font-mono">
        <Calendar className="size-3.5 text-muted-foreground shrink-0" />
        {isSingleDay ? <span>{date || start_date}</span> : (<><span>{start_date}</span><span className="text-muted-foreground">→</span><span>{end_date}</span></>)}
      </div>
      <div className="flex items-center gap-1.5">
        <Badge variant="outline" className="text-[10px] py-0 px-1.5 font-mono">
          {days_count} {Number(days_count) === 1 ? t("absences.day") : t("absences.days")}
        </Badge>
        {!is_paid && <Badge variant="destructive" className="text-[10px] py-0 px-1.5">{t("absences.unpaid")}</Badge>}
      </div>
    </div>
  )
}

export function AbsenceCertificateCell({ absence, t }: { absence: AbsenceResource; t: TFunction }) {
  const { certificate_url, certificate_name } = absence.attributes
  if (!certificate_url) return <span className="text-xs text-muted-foreground font-mono">—</span>
  const label = certificate_name || t("absences.view_certificate")
  return (
    <a href={certificate_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs text-primary hover:underline font-medium" title={label}>
      <FileText className="size-3.5" />
      <span className="truncate max-w-[110px]">{label}</span>
    </a>
  )
}

