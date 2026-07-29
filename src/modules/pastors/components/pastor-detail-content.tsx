"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  AlertTriangle,
  Calendar,
  IdCard,
  Landmark,
  Mail,
  Pencil,
  Phone,
  User,
  BookOpen,
  FileText,
  Clock,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { usePastor } from "@/modules/pastors/hooks/usePastorsQueries"
import { ContractsTab } from "./contracts/contracts-tab"
import { ChurchHistoriesTab } from "./church-histories/church-histories-tab"
import {
  PASTORAL_ROLE_LABELS,
  PASTOR_STATUS_LABELS,
  PastorStatus,
  PastoralRole,
  CONTRACT_TYPE_LABELS,
  SALARY_TYPE_LABELS,
} from "@/modules/pastors/types"
import { useTranslation } from "@/context/i18n-context"

interface Props {
  pastorId: string
}

const STATUS_VARIANTS: Record<PastorStatus, "default" | "secondary" | "destructive" | "outline"> = {
  active: "default",
  inactive: "secondary",
  retired: "outline",
  suspended: "destructive",
  on_leave: "secondary",
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value?: string | null }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-muted-foreground shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium wrap-break-word">{value}</p>
      </div>
    </div>
  )
}

function CredentialAlert({ expiryDate, t }: { expiryDate: string | null; t: (key: string) => string }) {
  if (!expiryDate) return null
  const date = new Date(expiryDate)
  const today = new Date()
  const in30 = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
  const isExpired = date < today
  const isSoon = date <= in30 && !isExpired
  if (!isExpired && !isSoon) return null
  const message = isExpired
    ? t("pastors.detail.credential_expired").replace("{date}", date.toLocaleDateString("es"))
    : t("pastors.detail.credential_expiring")
      .replace("{date}", date.toLocaleDateString("es"))
      .replace("{days}", String(Math.ceil((date.getTime() - today.getTime()) / 86400000)))
  return (
    <div className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm ${isExpired ? "bg-destructive/10 text-destructive" : "bg-orange-50 text-orange-700 border border-orange-200"}`}>
      <AlertTriangle className="h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  )
}

export function PastorDetailContent({ pastorId }: Props) {
  const router = useRouter()
  const { t } = useTranslation()
  const { data, isLoading } = usePastor(pastorId)

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="space-y-4">
          <Card>
            <CardContent className="pt-6 space-y-3">
              <Skeleton className="h-16 w-16 rounded-full mx-auto" />
              <Skeleton className="h-5 w-3/4 mx-auto" />
              <Skeleton className="h-4 w-1/2 mx-auto" />
            </CardContent>
          </Card>
        </div>
        <div className="lg:col-span-2">
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    )
  }

  if (!data) {
    return <p className="text-center text-muted-foreground py-10">{t("pastors.detail.not_found")}</p>
  }

  const attrs = data.attributes
  const member = attrs.member?.data
  const fullName = member?.full_name ?? `${member?.first_name ?? ""} ${member?.last_name ?? ""}`.trim()
  const initials = fullName.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()
  const color = member?.color ?? "#94a3b8"
  const status = attrs.status as PastorStatus
  const role = attrs.pastoral_role as PastoralRole
  const contract = attrs.active_contract

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Sidebar */}
      <div className="space-y-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center gap-3">
              <Avatar className="h-16 w-16">
                <AvatarFallback style={{ backgroundColor: color }} className="text-white text-xl font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-1">
                <p className="font-bold text-lg leading-tight">{fullName || "—"}</p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  <Badge variant={STATUS_VARIANTS[status] ?? "outline"}>
                    {PASTOR_STATUS_LABELS[status] ?? status}
                  </Badge>
                  <Badge variant="outline">{PASTORAL_ROLE_LABELS[role] ?? role}</Badge>
                </div>
              </div>

              <Separator />

              <div className="w-full space-y-3 text-left">
                {member?.email && (
                  <InfoRow icon={<Mail className="h-4 w-4" />} label={t("pastors.detail.email")} value={member.email} />
                )}
                {member?.phone && (
                  <InfoRow icon={<Phone className="h-4 w-4" />} label={t("pastors.detail.phone")} value={member.phone} />
                )}
                {attrs.church && (
                  <InfoRow icon={<Landmark className="h-4 w-4" />} label={t("pastors.detail.church")} value={attrs.church.data.name} />
                )}
                {attrs.ordination_date && (
                  <InfoRow
                    icon={<Calendar className="h-4 w-4" />}
                    label={t("pastors.detail.ordination")}
                    value={new Date(attrs.ordination_date).toLocaleDateString("es", { year: "numeric", month: "long", day: "numeric" })}
                  />
                )}
              </div>

              <Separator />

              <Button
                className="w-full"
                variant="outline"
                size="sm"
                onClick={() => router.push(`/pastors/${pastorId}/edit`)}
              >
                <Pencil className="mr-2 h-3.5 w-3.5" />
                {t("pastors.detail.edit_pastor")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {attrs.credential_expiry_date && (
          <CredentialAlert expiryDate={attrs.credential_expiry_date} t={t} />
        )}

        {contract && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <FileText className="h-4 w-4" />
                {t("pastors.detail.active_contract")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div>
                <p className="text-xs text-muted-foreground">{t("pastors.detail.type")}</p>
                <p className="font-medium">{CONTRACT_TYPE_LABELS[contract.data.attributes.contract_type] ?? contract.data.attributes.contract_type}</p>
              </div>
              {contract.data.attributes.salary && (
                <div>
                  <p className="text-xs text-muted-foreground">{t("pastors.detail.salary")}</p>
                  <p className="font-medium">
                    {Number(contract.data.attributes.salary).toLocaleString("es")} {contract.data.attributes.salary_currency}
                    {contract.data.attributes.salary_type && (
                      <span className="text-xs text-muted-foreground ml-1">/ {SALARY_TYPE_LABELS[contract.data.attributes.salary_type]}</span>
                    )}
                  </p>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground">{t("pastors.detail.end")}</p>
                <p className="font-medium">
                  {contract.data.attributes.end_date
                    ? new Date(contract.data.attributes.end_date).toLocaleDateString("es")
                    : t("pastors.detail.indefinite")}
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Main content with tabs */}
      <div className="lg:col-span-2">
        <Tabs defaultValue="profile">
          <TabsList className="mb-4">
            <TabsTrigger value="profile" className="gap-1.5">
              <User className="h-3.5 w-3.5" />
              {t("pastors.detail.tab_profile")}
            </TabsTrigger>
            <TabsTrigger value="contracts" className="gap-1.5">
              <FileText className="h-3.5 w-3.5" />
              {t("pastors.detail.tab_contracts")}
            </TabsTrigger>
            <TabsTrigger value="history" className="gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {t("pastors.detail.tab_history")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <IdCard className="h-4 w-4" />
                    {t("pastors.detail.credentials")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoRow
                    icon={<IdCard className="h-4 w-4" />}
                    label={t("pastors.detail.credential_number")}
                    value={attrs.credential_number}
                  />
                  <InfoRow
                    icon={<Calendar className="h-4 w-4" />}
                    label={t("pastors.detail.credential_expiry")}
                    value={attrs.credential_expiry_date
                      ? new Date(attrs.credential_expiry_date).toLocaleDateString("es", { year: "numeric", month: "long", day: "numeric" })
                      : null}
                  />
                  <InfoRow
                    icon={<Calendar className="h-4 w-4" />}
                    label={t("pastors.detail.ordination_date")}
                    value={attrs.ordination_date
                      ? new Date(attrs.ordination_date).toLocaleDateString("es", { year: "numeric", month: "long", day: "numeric" })
                      : null}
                  />
                  <InfoRow
                    icon={<Landmark className="h-4 w-4" />}
                    label={t("pastors.detail.ordination_church")}
                    value={attrs.ordination_church}
                  />
                </CardContent>
              </Card>

              {attrs.bio && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <BookOpen className="h-4 w-4" />
                      {t("pastors.detail.biography")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div
                    className="text-sm leading-relaxed text-muted-foreground [&_h1]:text-xl [&_h1]:font-bold [&_h1]:mb-2 [&_h2]:text-lg [&_h2]:font-semibold [&_h2]:mb-2 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:mb-1 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:mb-3 [&_li]:mb-1 [&_strong]:font-semibold [&_em]:italic [&_a]:underline"
                    dangerouslySetInnerHTML={{ __html: attrs.bio }}
                  />
                  </CardContent>
                </Card>
              )}

              {attrs.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">{t("pastors.detail.internal_notes")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">{attrs.notes}</p>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t("pastors.detail.record")}</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <InfoRow
                    icon={<Calendar className="h-4 w-4" />}
                    label={t("pastors.detail.created")}
                    value={attrs.created_at}
                  />
                  <InfoRow
                    icon={<Calendar className="h-4 w-4" />}
                    label={t("pastors.detail.updated")}
                    value={attrs.updated_at}
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="contracts">
            <ContractsTab pastorId={pastorId} />
          </TabsContent>

          <TabsContent value="history">
            <ChurchHistoriesTab pastorId={pastorId} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
