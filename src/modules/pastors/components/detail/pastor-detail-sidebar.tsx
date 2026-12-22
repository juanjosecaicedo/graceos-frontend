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
import { CONTRACT_TYPE_LABELS, ContractType, SALARY_TYPE_LABELS, SalaryType } from "@/modules/contracts/types"
import { PASTORAL_ROLE_LABELS, PASTOR_STATUS_LABELS, PastoralRole, PastorAttributes, PastorStatus } from "@/modules/pastors/types"
import { PastorCredentialAlert } from "./pastor-credential-alert"
import { PastorInfoRow } from "./pastor-info-row"

const STATUS_VARIANTS: Record<PastorStatus, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  inactive: "secondary",
  retired: "outline",
  suspended: "destructive",
  on_leave: "secondary",
}

export function PastorDetailSidebar({ pastorId, attrs }: { pastorId: string; attrs: PastorAttributes }) {
  const router = useRouter()
  const { t, locale } = useTranslation()
  const dateLocale = locale === "en" ? "en-US" : "es-CO"
  const member = attrs.member?.data
  const fullName = member?.full_name ?? `${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim()
  const avatarUrl = (member as { avatar?: string; avatar_url?: string | null } | undefined)?.avatar_url
    ?? (member as { avatar?: string } | undefined)?.avatar
  const status = attrs.status as PastorStatus
  const role = attrs.pastoral_role as PastoralRole
  const contract = attrs.active_contract

  return (
    <div className="lg:col-span-4 flex flex-col gap-4">
      <Card className="border border-border/80 shadow-2xs">
        <CardContent className="pt-6 flex flex-col items-center text-center gap-4">
          <UserAvatar name={fullName} avatar={avatarUrl} color={member?.color ?? "#94a3b8"} className="size-16 font-bold text-base shadow-md" />
          <div className="space-y-1">
            <p className="font-bold text-lg leading-tight text-foreground">{fullName || "—"}</p>
            <div className="flex flex-wrap justify-center gap-1.5 pt-1">
              <Badge variant={STATUS_VARIANTS[status] ?? "outline"} className="font-mono text-xs">{PASTOR_STATUS_LABELS[status] ? t(PASTOR_STATUS_LABELS[status]) : status}</Badge>
              <Badge variant="outline" className="font-mono text-xs bg-primary/5 text-primary border-primary/20">{PASTORAL_ROLE_LABELS[role] ? t(PASTORAL_ROLE_LABELS[role]) : role}</Badge>
            </div>
          </div>
          <Separator />
          <div className="w-full flex flex-col gap-3 text-left">
            {member?.email && <PastorInfoRow icon={<Mail className="size-4" />} label={t("pastors.detail.email")} value={member.email} href={`mailto:${member.email}`} />}
            {member?.phone && <PastorInfoRow icon={<Phone className="size-4" />} label={t("pastors.detail.phone")} value={member.phone} href={`tel:${member.phone}`} />}
            {attrs.church && <PastorInfoRow icon={<Building2 className="size-4" />} label={t("pastors.detail.church")} value={attrs.church.data.name} />}
            {attrs.ordination_date && <PastorInfoRow icon={<Calendar className="size-4" />} label={t("pastors.detail.ordination")} value={new Date(attrs.ordination_date).toLocaleDateString(dateLocale, { year: "numeric", month: "long", day: "numeric" })} />}
          </div>
          <PermissionGuard permissions={["edit_pastors"]}>
            <Separator />
            <Button className="w-full" variant="outline" size="sm" onClick={() => router.push(`/pastors/${pastorId}/edit`)}>
              <Pencil data-icon="inline-start" />{t("pastors.detail.edit_pastor")}
            </Button>
          </PermissionGuard>
        </CardContent>
      </Card>

      {attrs.credential_expiry_date && <PastorCredentialAlert expiryDate={attrs.credential_expiry_date} />}

      {contract && (
        <Card className="border border-border/80 shadow-2xs">
          <CardHeader className="pb-2 border-b border-border/60">
            <CardTitle className="text-xs font-mono uppercase tracking-wider font-semibold flex items-center gap-2 text-muted-foreground"><FileText className="size-4 text-primary" />{t("pastors.detail.active_contract")}</CardTitle>
          </CardHeader>
          <CardContent className="pt-3 flex flex-col gap-2.5 text-xs">
            <div><span className="text-[10px] font-mono text-muted-foreground uppercase block">{t("pastors.detail.type")}</span><span className="font-semibold text-foreground">{t(CONTRACT_TYPE_LABELS[contract.data.attributes.contract_type as ContractType] ?? contract.data.attributes.contract_type)}</span></div>
            {contract.data.attributes.salary && (
              <div>
                <span className="text-[10px] font-mono text-muted-foreground uppercase block">{t("pastors.detail.salary")}</span>
                <div className="flex items-center gap-1 font-semibold text-foreground">
                  <DollarSign className="size-3.5 text-emerald-500" />
                  <span>${Number(contract.data.attributes.salary).toLocaleString(dateLocale)} {contract.data.attributes.salary_currency || "COP"}</span>
                  {contract.data.attributes.salary_type && <span className="text-[10px] text-muted-foreground font-mono">/ {t(SALARY_TYPE_LABELS[contract.data.attributes.salary_type as SalaryType] ?? contract.data.attributes.salary_type)}</span>}
                </div>
              </div>
            )}
            <div><span className="text-[10px] font-mono text-muted-foreground uppercase block">{t("pastors.detail.end")}</span><span className="font-medium text-foreground">{contract.data.attributes.end_date ? new Date(contract.data.attributes.end_date).toLocaleDateString(dateLocale, { year: "numeric", month: "short", day: "numeric" }) : t("pastors.detail.indefinite")}</span></div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

