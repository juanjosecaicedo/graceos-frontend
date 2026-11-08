"use client"

import { Building2, Calendar, DollarSign, FileText, Mail, Pencil, Phone } from "lucide-react"
import { useRouter } from "next/navigation"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import UserAvatar from "@/components/user-avatar"
import { useTranslation } from "@/context/i18n-context"
import { CONTRACT_TYPE_LABELS, SALARY_TYPE_LABELS } from "@/modules/contracts/types"
import { EMPLOYEE_STATUS_LABELS, EmployeeAttributes, EmployeeStatus } from "@/modules/employees/types"
import { EmployeeInfoRow } from "./employee-info-row"

const STATUS_VARIANTS: Record<EmployeeStatus, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  inactive: "secondary",
  terminated: "destructive",
  on_leave: "outline",
}

export function EmployeeDetailSidebar({ employeeId, attrs }: { employeeId: string | number; attrs: EmployeeAttributes }) {
  const router = useRouter()
  const { t, locale } = useTranslation()
  const dateLocale = locale === "en" ? "en-US" : "es-CO"
  const member = attrs.member?.data
  const fullName = member?.full_name ?? `${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim()
  const avatarUrl = (member as { avatar?: string } | undefined)?.avatar
  const status = attrs.status as EmployeeStatus
  const c = attrs.active_contract?.data.attributes

  return (
    <div className="lg:col-span-4 flex flex-col gap-4">
      <Card className="border border-border/80 shadow-2xs">
        <CardContent className="pt-6 flex flex-col items-center text-center gap-4">
          <UserAvatar name={fullName} avatar={avatarUrl} color={member?.color ?? "#94a3b8"} className="size-16 font-bold text-base shadow-md" />
          <div className="space-y-1">
            <p className="font-bold text-lg leading-tight text-foreground">{fullName || "—"}</p>
            <div className="flex flex-wrap justify-center gap-1.5 pt-1">
              <Badge variant={STATUS_VARIANTS[status] ?? "outline"} className="font-mono text-xs">{t(EMPLOYEE_STATUS_LABELS[status] ?? status)}</Badge>
              {attrs.department && <Badge variant="outline" className="font-mono text-xs bg-primary/5 text-primary border-primary/20">{attrs.department}</Badge>}
            </div>
          </div>
          <Separator />
          <div className="w-full flex flex-col gap-3 text-left">
            {member?.email && <EmployeeInfoRow icon={<Mail className="size-4" />} label={t("employees.detail.email")} value={member.email} href={`mailto:${member.email}`} />}
            {member?.phone && <EmployeeInfoRow icon={<Phone className="size-4" />} label={t("employees.detail.phone")} value={member.phone} href={`tel:${member.phone}`} />}
            {attrs.church && <EmployeeInfoRow icon={<Building2 className="size-4" />} label={t("employees.detail.church")} value={attrs.church.data.name} />}
            {attrs.hire_date && <EmployeeInfoRow icon={<Calendar className="size-4" />} label={t("employees.detail.hire_date")} value={new Date(attrs.hire_date).toLocaleDateString(dateLocale, { year: "numeric", month: "long", day: "numeric" })} />}
          </div>
          <PermissionGuard permissions={["edit_employees"]}>
            <Button className="w-full" variant="outline" size="sm" onClick={() => router.push(`/employees/${employeeId}/edit`)}>
              <Pencil data-icon="inline-start" />{t("employees.detail.edit_employee")}
            </Button>
          </PermissionGuard>
        </CardContent>
      </Card>

      {c && (
        <Card className="border border-border/80 shadow-2xs">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2 text-muted-foreground"><FileText className="size-4 text-primary" />{t("employees.detail.active_contract")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-3 flex flex-col gap-2.5 text-xs">
            <div><span className="text-[10px] font-mono text-muted-foreground uppercase block">{t("employees.detail.type")}</span><span className="font-semibold text-foreground">{t(CONTRACT_TYPE_LABELS[c.contract_type] ?? c.contract_type)}</span></div>
            {c.salary && (
              <div>
                <span className="text-[10px] font-mono text-muted-foreground uppercase block">{t("employees.detail.salary")}</span>
                <div className="flex items-center gap-1 font-semibold text-foreground">
                  <DollarSign className="size-3.5 text-emerald-500" />
                  <span>${Number(c.salary).toLocaleString(dateLocale)} {c.salary_currency || "COP"}</span>
                  {c.salary_type && <span className="text-[10px] text-muted-foreground font-mono">/ {t(SALARY_TYPE_LABELS[c.salary_type] ?? c.salary_type)}</span>}
                </div>
              </div>
            )}
            <div><span className="text-[10px] font-mono text-muted-foreground uppercase block">{t("employees.detail.end")}</span><span className="font-medium text-foreground">{c.end_date ? new Date(c.end_date).toLocaleDateString(dateLocale, { year: "numeric", month: "short", day: "numeric" }) : t("employees.detail.indefinite")}</span></div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

