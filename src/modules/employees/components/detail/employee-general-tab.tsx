"use client"

import { Briefcase, Building2, Calendar, Clock, FileText } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTranslation } from "@/context/i18n-context"
import { EmployeeAttributes } from "@/modules/employees/types"
import { EmployeeInfoRow } from "./employee-info-row"

export function EmployeeGeneralTab({ attrs }: { attrs: EmployeeAttributes }) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col gap-4 pt-2">
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <Briefcase className="size-4 text-primary" />
            {t("employees.detail.job_info")}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <EmployeeInfoRow icon={<Briefcase className="size-4" />} label={t("employees.columns.position")} value={attrs.position} />
          <EmployeeInfoRow icon={<Building2 className="size-4" />} label={t("employees.columns.department")} value={attrs.department} />
          <EmployeeInfoRow icon={<FileText className="size-4" />} label={t("employees.columns.code")} value={attrs.employee_code} />
          <EmployeeInfoRow icon={<Clock className="size-4" />} label={t("employees.form.work_schedule")} value={attrs.work_schedule} />
        </CardContent>
      </Card>

      {attrs.notes && (
        <Card className="border border-border/80 shadow-2xs">
          <CardHeader className="pb-3 border-b border-border/60">
            <CardTitle className="text-sm font-bold">{t("employees.detail.internal_notes")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <p className="text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap">{attrs.notes}</p>
          </CardContent>
        </Card>
      )}

      <Card className="border border-border/80 shadow-2xs">
        <CardHeader className="pb-3 border-b border-border/60">
          <CardTitle className="text-sm font-bold">{t("employees.detail.record")}</CardTitle>
        </CardHeader>
        <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <EmployeeInfoRow icon={<Calendar className="size-4" />} label={t("employees.detail.created_at")} value={attrs.created_at} />
          <EmployeeInfoRow icon={<Calendar className="size-4" />} label={t("employees.detail.updated_at")} value={attrs.updated_at} />
        </CardContent>
      </Card>
    </div>
  )
}

