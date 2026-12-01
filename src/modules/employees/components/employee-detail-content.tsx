"use client"

import { Briefcase, CalendarOff, FileText } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useTranslation } from "@/context/i18n-context"
import { AbsencesTab } from "@/modules/absences/components/absences-tab"
import { ContractsTab } from "@/modules/contracts/components/contracts-tab"
import { useEmployee } from "@/modules/employees/hooks/useEmployeesQueries"
import { EmployeeDetailSidebar } from "./detail/employee-detail-sidebar"
import { EmployeeGeneralTab } from "./detail/employee-general-tab"

export function EmployeeDetailContent({ employeeId }: { employeeId: string | number }) {
  const { t } = useTranslation()
  const { data, isLoading } = useEmployee(employeeId)

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 flex flex-col gap-4">
          <Card className="border border-border/80 shadow-2xs">
            <CardContent className="pt-6 space-y-3 flex flex-col items-center">
              <Skeleton className="size-16 rounded-full mx-auto" />
              <Skeleton className="h-5 w-3/4 mx-auto" />
              <Skeleton className="h-4 w-1/2 mx-auto" />
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-8"><Skeleton className="h-96 w-full rounded-xl" /></div>
      </div>
    )
  }

  if (!data) {
    return (
      <Card className="p-8 text-center border-dashed">
        <p className="text-sm text-muted-foreground">{t("employees.detail.not_found")}</p>
      </Card>
    )
  }

  const attrs = data.attributes
  const member = attrs.member?.data
  const personName = member?.full_name || `${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim()

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <EmployeeDetailSidebar employeeId={employeeId} attrs={attrs} />

      <div className="lg:col-span-8 flex flex-col gap-4">
        <Tabs defaultValue="general">
          <TabsList className="mb-2">
            <TabsTrigger value="general" className="gap-1.5 text-xs"><Briefcase className="size-3.5" />{t("employees.detail.tab_general")}</TabsTrigger>
            <TabsTrigger value="contracts" className="gap-1.5 text-xs"><FileText className="size-3.5" />{t("employees.detail.tab_contracts")}</TabsTrigger>
            <TabsTrigger value="absences" className="gap-1.5 text-xs"><CalendarOff className="size-3.5" />{t("employees.detail.tab_absences")}</TabsTrigger>
          </TabsList>

          <TabsContent value="general"><EmployeeGeneralTab attrs={attrs} /></TabsContent>
          <TabsContent value="contracts" className="pt-2">
            <ContractsTab parentType="employees" parentId={employeeId} churchId={attrs.church_id} />
          </TabsContent>
          <TabsContent value="absences" className="pt-2">
            <AbsencesTab absentableType="employee" absentableId={employeeId} churchId={attrs.church_id} personName={personName} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
