"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Briefcase,
  Building2,
  Calendar,
  CalendarOff,
  Clock,
  DollarSign,
  FileText,
  Mail,
  Pencil,
  Phone,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useEmployee } from "@/modules/employees/hooks/useEmployeesQueries"
import { ContractsTab } from "@/modules/contracts/components/contracts-tab"
import { AbsencesTab } from "@/modules/absences/components/absences-tab"
import {
  EMPLOYEE_STATUS_LABELS,
  EmployeeStatus,
} from "@/modules/employees/types"
import {
  CONTRACT_TYPE_LABELS,
  SALARY_TYPE_LABELS,
} from "@/modules/contracts/types"
import { useTranslation } from "@/context/i18n-context"
import UserAvatar from "@/components/user-avatar"
import { PermissionGuard } from "@/components/auth/permission-guard"

interface Props {
  employeeId: string | number
}

const STATUS_VARIANTS: Record<
  EmployeeStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  active: "default",
  inactive: "secondary",
  terminated: "destructive",
  on_leave: "outline",
}

function InfoRow({
  icon,
  label,
  value,
  href,
}: {
  icon: React.ReactNode
  label: string
  value?: string | null
  href?: string
}) {
  if (!value) return null
  return (
    <div className="flex items-start gap-2.5 text-xs">
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div className="flex flex-col min-w-0">
        <span className="text-[10px] font-mono text-muted-foreground uppercase tracking-wider">
          {label}
        </span>
        {href ? (
          <a
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="text-foreground hover:underline font-medium break-all"
          >
            {value}
          </a>
        ) : (
          <span className="text-foreground font-medium break-all">{value}</span>
        )}
      </div>
    </div>
  )
}

export function EmployeeDetailContent({ employeeId }: Props) {
  const router = useRouter()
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
        <div className="lg:col-span-8">
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <Card className="p-8 text-center border-dashed">
        <p className="text-sm text-muted-foreground">
          {t("employees.detail.not_found")}
        </p>
      </Card>
    )
  }

  const attrs = data.attributes
  const member = attrs.member?.data
  const fullName =
    member?.full_name ??
    `${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim()
  const avatarUrl = (member as unknown as { avatar?: string })?.avatar
  const color = member?.color ?? "#94a3b8"
  const status = attrs.status as EmployeeStatus
  const contract = attrs.active_contract

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Sidebar (Left Column) */}
      <div className="lg:col-span-4 flex flex-col gap-4">
        <Card className="border border-border/80 shadow-2xs">
          <CardContent className="pt-6 flex flex-col items-center text-center gap-4">
            <UserAvatar
              name={fullName}
              avatar={avatarUrl}
              color={color}
              className="size-16 font-bold text-base shadow-md"
            />

            <div className="space-y-1">
              <p className="font-bold text-lg leading-tight text-foreground">
                {fullName || "—"}
              </p>
              <div className="flex flex-wrap justify-center gap-1.5 pt-1">
                <Badge
                  variant={STATUS_VARIANTS[status] ?? "outline"}
                  className="font-mono text-xs"
                >
                  {t(EMPLOYEE_STATUS_LABELS[status] ?? status)}
                </Badge>
                {attrs.department && (
                  <Badge
                    variant="outline"
                    className="font-mono text-xs bg-primary/5 text-primary border-primary/20"
                  >
                    {attrs.department}
                  </Badge>
                )}
              </div>
            </div>

            <Separator />

            <div className="w-full flex flex-col gap-3 text-left">
              {member?.email && (
                <InfoRow
                  icon={<Mail className="size-4" />}
                  label={t("employees.detail.email")}
                  value={member.email}
                  href={`mailto:${member.email}`}
                />
              )}
              {member?.phone && (
                <InfoRow
                  icon={<Phone className="size-4" />}
                  label={t("employees.detail.phone")}
                  value={member.phone}
                  href={`tel:${member.phone}`}
                />
              )}
              {attrs.church && (
                <InfoRow
                  icon={<Building2 className="size-4" />}
                  label={t("employees.detail.church")}
                  value={attrs.church.data.name}
                />
              )}
              {attrs.hire_date && (
                <InfoRow
                  icon={<Calendar className="size-4" />}
                  label={t("employees.detail.hire_date")}
                  value={new Date(attrs.hire_date).toLocaleDateString(
                    "es-CO",
                    { year: "numeric", month: "long", day: "numeric" }
                  )}
                />
              )}
            </div>

            <PermissionGuard permissions={["edit_employees"]}>
              <Button
                className="w-full"
                variant="outline"
                size="sm"
                onClick={() => router.push(`/employees/${employeeId}/edit`)}
              >
                <Pencil data-icon="inline-start" />
                {t("employees.detail.edit_employee")}
              </Button>
            </PermissionGuard>
          </CardContent>
        </Card>

        {/* Resumen de contrato activo */}
        {contract && (
          <Card className="border border-border/80 shadow-2xs">
            <CardHeader className="pb-2 border-b border-border/60">
              <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2 text-muted-foreground">
                <FileText className="size-4 text-primary" />
                {t("employees.detail.active_contract")}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-3 flex flex-col gap-2.5 text-xs">
              <div>
                <span className="text-[10px] font-mono text-muted-foreground uppercase block">
                  {t("employees.detail.type")}
                </span>
                <span className="font-semibold text-foreground">
                  {t(
                    CONTRACT_TYPE_LABELS[
                      contract.data.attributes.contract_type
                    ] ?? contract.data.attributes.contract_type
                  )}
                </span>
              </div>
              {contract.data.attributes.salary && (
                <div>
                  <span className="text-[10px] font-mono text-muted-foreground uppercase block">
                    {t("employees.detail.salary")}
                  </span>
                  <div className="flex items-center gap-1 font-semibold text-foreground">
                    <DollarSign className="size-3.5 text-emerald-500" />
                    <span>
                      $
                      {Number(contract.data.attributes.salary).toLocaleString(
                        "es-CO"
                      )}{" "}
                      {contract.data.attributes.salary_currency || "COP"}
                    </span>
                    {contract.data.attributes.salary_type && (
                      <span className="text-[10px] text-muted-foreground font-mono">
                        /{" "}
                        {t(
                          SALARY_TYPE_LABELS[
                            contract.data.attributes.salary_type
                          ] ?? contract.data.attributes.salary_type
                        )}
                      </span>
                    )}
                  </div>
                </div>
              )}
              <div>
                <span className="text-[10px] font-mono text-muted-foreground uppercase block">
                  {t("employees.detail.end")}
                </span>
                <span className="font-medium text-foreground">
                  {contract.data.attributes.end_date
                    ? new Date(
                        contract.data.attributes.end_date
                      ).toLocaleDateString("es-CO", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })
                    : t("employees.detail.indefinite")}
                </span>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Main Content with Tabs (Right Column) */}
      <div className="lg:col-span-8 flex flex-col gap-4">
        <Tabs defaultValue="general">
          <TabsList className="mb-2">
            <TabsTrigger value="general" className="gap-1.5 text-xs">
              <Briefcase className="size-3.5" />
              {t("employees.detail.tab_general")}
            </TabsTrigger>
            <TabsTrigger value="contracts" className="gap-1.5 text-xs">
              <FileText className="size-3.5" />
              {t("employees.detail.tab_contracts")}
            </TabsTrigger>
            <TabsTrigger value="absences" className="gap-1.5 text-xs">
              <CalendarOff className="size-3.5" />
              {t("employees.detail.tab_absences")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="flex flex-col gap-4 pt-2">
            <Card className="border border-border/80 shadow-2xs">
              <CardHeader className="pb-3 border-b border-border/60">
                <CardTitle className="text-sm font-bold flex items-center gap-2">
                  <Briefcase className="size-4 text-primary" />
                  {t("employees.detail.job_info")}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InfoRow
                  icon={<Briefcase className="size-4" />}
                  label={t("employees.columns.position")}
                  value={attrs.position}
                />
                <InfoRow
                  icon={<Building2 className="size-4" />}
                  label={t("employees.columns.department")}
                  value={attrs.department}
                />
                <InfoRow
                  icon={<FileText className="size-4" />}
                  label={t("employees.columns.code")}
                  value={attrs.employee_code}
                />
                <InfoRow
                  icon={<Clock className="size-4" />}
                  label={t("employees.form.work_schedule")}
                  value={attrs.work_schedule}
                />
              </CardContent>
            </Card>

            {attrs.notes && (
              <Card className="border border-border/80 shadow-2xs">
                <CardHeader className="pb-3 border-b border-border/60">
                  <CardTitle className="text-sm font-bold">
                    {t("employees.detail.internal_notes")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-4">
                  <p className="text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap">
                    {attrs.notes}
                  </p>
                </CardContent>
              </Card>
            )}

            <Card className="border border-border/80 shadow-2xs">
              <CardHeader className="pb-3 border-b border-border/60">
                <CardTitle className="text-sm font-bold">
                  {t("employees.detail.record")}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <InfoRow
                  icon={<Calendar className="size-4" />}
                  label={t("employees.detail.created_at")}
                  value={attrs.created_at}
                />
                <InfoRow
                  icon={<Calendar className="size-4" />}
                  label={t("employees.detail.updated_at")}
                  value={attrs.updated_at}
                />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contracts" className="pt-2">
            <ContractsTab
              parentType="employees"
              parentId={employeeId}
              churchId={attrs.church_id}
            />
          </TabsContent>

          <TabsContent value="absences" className="pt-2">
            <AbsencesTab
              absentableType="employee"
              absentableId={employeeId}
              churchId={attrs.church_id}
              personName={member?.full_name || `${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim()}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
