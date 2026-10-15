"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import UserAvatar from "@/components/user-avatar"
import {
  Briefcase,
  Building2,
  Calendar,
  CalendarClock,
  Droplet,
  HeartHandshake,
  IdCard,
  Landmark,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Sparkles,
  User,
  Users,
  Wallet,
} from "lucide-react"
import { useRouter } from "next/navigation"
import { useMember } from "@/modules/members/hooks/useMembersQueries"
import { useTranslation } from "@/context/i18n-context"
import { formatPrice, getAcronym } from "@/lib/utils"
import type { TFunction } from "@/context/i18n-context"
import type { DocumentTypes } from "@/modules/members/types/members"

interface Props {
  memberId: string
}

type BadgeVariant = "default" | "secondary" | "destructive" | "outline"

const getStatusVariant = (status: string): BadgeVariant => {
  if (status === "active" || status === "activo") return "default"
  if (status === "inactive" || status === "inactivo") return "secondary"
  return "outline"
}

const getStatusLabel = (status: string, t: TFunction) => {
  const statuses: Record<string, string> = {
    activo: t("members.filters.active"),
    inactivo: t("members.filters.inactive"),
    transferido: t("members.filters.transferred"),
    active: t("members.filters.active"),
    inactive: t("members.filters.inactive"),
    transferred: t("members.filters.transferred"),
  }
  return statuses[status] || status
}

const getLevelVariant = (level: string): BadgeVariant => {
  if (level === "leader") return "default"
  if (level === "mature") return "secondary"
  return "outline"
}

const getLevelLabel = (level: string, t: TFunction) => {
  const levels: Record<string, string> = {
    new_believer: t("members.filters.new_believer"),
    growing: t("members.filters.growing"),
    mature: t("members.filters.mature"),
    leader: t("members.filters.leader"),
  }
  return levels[level] || level
}

const getEmploymentStatusLabel = (status: string, t: TFunction) => {
  const statuses: Record<string, string> = {
    active: t("members.status.active"),
    inactive: t("members.status.inactive"),
    terminated: t("members.status.terminated"),
    on_leave: t("members.status.on_leave"),
  }
  return statuses[status] || status
}

const getDocumentTypeLabel = (type: string, t: TFunction) => {
  const types: Record<string, string> = {
    national_id: t("members.document_type.cedula"),
    passport: t("members.document_type.pasaporte"),
    foreign_id: t("members.document_type.cedula_extranjeria"),
    identity_card: t("members.document_type.tarjeta_identidad"),
    other: t("members.document_type.otro"),
  }
  return types[type] || type
}

const getGenderLabel = (gender: string, t: TFunction) => {
  const genders: Record<string, string> = {
    male: t("members.form_fields.personal.gender_male"),
    female: t("members.form_fields.personal.gender_female"),
    other: t("members.form_fields.personal.gender_other"),
  }
  return genders[gender] || gender
}

const getMaritalLabel = (status: string, t: TFunction) => {
  const statuses: Record<string, string> = {
    single: t("members.form_fields.personal.marital_single"),
    married: t("members.form_fields.personal.marital_married"),
    divorced: t("members.form_fields.personal.marital_divorced"),
    widowed: t("members.form_fields.personal.marital_widowed"),
  }
  return statuses[status] || status
}

const toTagList = (value: string[] | string | null | undefined): string[] => {
  if (!value) return []
  if (Array.isArray(value)) return value
  return value.split(",").map((tag) => tag.trim()).filter(Boolean)
}

const prettifyTag = (tag: string) =>
  tag.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())

const formatLongDate = (date: string | null) => {
  if (!date) return null
  return new Date(date).toLocaleDateString("es", { year: "numeric", month: "long", day: "numeric" })
}

const getEmergencyContact = (
  contact: string | Record<string, string> | null
): { name?: string; phone?: string; relationship?: string } | null => {
  if (!contact) return null
  if (typeof contact === "string") {
    try {
      return JSON.parse(contact)
    } catch {
      return { name: contact }
    }
  }
  return contact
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

export function MemberDetailContent({ memberId }: Props) {
  const router = useRouter()
  const { t } = useTranslation()
  const { data, isLoading } = useMember(memberId)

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

  const member = data?.data

  if (!member) {
    return <p className="text-center text-muted-foreground py-10">{t("members.detail.not_found")}</p>
  }

  const attrs = member.attributes
  const documentLabel = attrs.document_type
    ? `${getAcronym(attrs.document_type as DocumentTypes) ?? getDocumentTypeLabel(attrs.document_type, t)}: ${attrs.document_number ?? "—"}`
    : null
  const skills = toTagList(attrs.skills)
  const availability = toTagList(attrs.availability)
  const emergencyContact = getEmergencyContact(attrs.emergency_contact)

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Sidebar */}
      <div className="space-y-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col items-center text-center gap-3">
              <UserAvatar className="size-14" name={attrs.full_name} color={attrs.color} />
              <div className="space-y-1">
                <p className="font-bold text-lg leading-tight">{attrs.full_name}</p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  <Badge variant={getStatusVariant(attrs.status)}>{getStatusLabel(attrs.status, t)}</Badge>
                  <Badge variant={getLevelVariant(attrs.spiritual_level)}>
                    {getLevelLabel(attrs.spiritual_level, t)}
                  </Badge>
                  {attrs.is_pastor && (
                    <Badge variant="outline">{t("members.detail.pastor")}</Badge>
                  )}
                  {attrs.is_visitor && (
                    <Badge variant="outline">{t("members.detail.visitor")}</Badge>
                  )}
                </div>
              </div>

              <Separator />

              <div className="w-full space-y-3 text-left">
                {attrs.email && (
                  <InfoRow icon={<Mail className="h-4 w-4" />} label={t("members.detail.email")} value={attrs.email} />
                )}
                {attrs.phone && (
                  <InfoRow icon={<Phone className="h-4 w-4" />} label={t("members.detail.phone")} value={attrs.phone} />
                )}
                {attrs.address && (
                  <InfoRow icon={<MapPin className="h-4 w-4" />} label={t("members.detail.address")} value={attrs.address} />
                )}
                {attrs.church?.data?.name && (
                  <InfoRow icon={<Landmark className="h-4 w-4" />} label={t("members.detail.church")} value={attrs.church.data.name} />
                )}
                <InfoRow
                  icon={<Calendar className="h-4 w-4" />}
                  label={t("members.detail.membership_date")}
                  value={formatLongDate(attrs.membership_date)}
                />
              </div>

              <Separator />

              <Button
                className="w-full"
                variant="outline"
                size="sm"
                onClick={() => router.push(`/members/${memberId}/edit`)}
              >
                <Pencil className="mr-2 h-3.5 w-3.5" />
                {t("members.detail.edit_member")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {attrs.is_employee && (
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <Briefcase className="h-4 w-4" />
                {t("members.detail.employment_info")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {attrs.position && (
                <div>
                  <p className="text-xs text-muted-foreground">{t("members.detail.position")}</p>
                  <p className="font-medium">{attrs.position}</p>
                </div>
              )}
              {attrs.department && (
                <div>
                  <p className="text-xs text-muted-foreground">{t("members.detail.department")}</p>
                  <p className="font-medium">{attrs.department}</p>
                </div>
              )}
              {attrs.employment_status && (
                <Badge variant={attrs.employment_status === "active" ? "default" : "outline"}>
                  {getEmploymentStatusLabel(attrs.employment_status, t)}
                </Badge>
              )}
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
              {t("members.detail.tab_profile")}
            </TabsTrigger>
            <TabsTrigger value="ministerial" className="gap-1.5">
              <Droplet className="h-3.5 w-3.5" />
              {t("members.detail.tab_ministerial")}
            </TabsTrigger>
            <TabsTrigger value="employment" className="gap-1.5">
              <Wallet className="h-3.5 w-3.5" />
              {t("members.detail.tab_employment")}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <IdCard className="h-4 w-4" />
                    {t("members.detail.personal_info")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoRow icon={<IdCard className="h-4 w-4" />} label={t("members.detail.document")} value={documentLabel} />
                  <InfoRow
                    icon={<Calendar className="h-4 w-4" />}
                    label={t("members.detail.birth_date")}
                    value={formatLongDate(attrs.birth_date)}
                  />
                  <InfoRow
                    icon={<User className="h-4 w-4" />}
                    label={t("members.detail.gender")}
                    value={attrs.gender ? getGenderLabel(attrs.gender, t) : null}
                  />
                  <InfoRow
                    icon={<Users className="h-4 w-4" />}
                    label={t("members.detail.marital_status")}
                    value={attrs.marital_status ? getMaritalLabel(attrs.marital_status, t) : null}
                  />
                </CardContent>
              </Card>

              {emergencyContact && (emergencyContact.name || emergencyContact.phone) && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                      <HeartHandshake className="h-4 w-4" />
                      {t("members.detail.emergency_contact")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <InfoRow icon={<User className="h-4 w-4" />} label={t("members.detail.name")} value={emergencyContact.name} />
                    <InfoRow icon={<Phone className="h-4 w-4" />} label={t("members.detail.phone")} value={emergencyContact.phone} />
                    <InfoRow
                      icon={<Users className="h-4 w-4" />}
                      label={t("members.detail.relationship")}
                      value={emergencyContact.relationship}
                    />
                  </CardContent>
                </Card>
              )}

              {attrs.notes && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">{t("members.detail.notes")}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">{attrs.notes}</p>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">{t("members.detail.record")}</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 gap-4">
                  <InfoRow icon={<Calendar className="h-4 w-4" />} label={t("members.detail.created")} value={attrs.created_at} />
                  <InfoRow icon={<Calendar className="h-4 w-4" />} label={t("members.detail.updated")} value={attrs.updated_at} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="ministerial">
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Droplet className="h-4 w-4" />
                    {t("members.detail.ministerial_info")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoRow
                    icon={<Sparkles className="h-4 w-4" />}
                    label={t("members.detail.spiritual_level")}
                    value={getLevelLabel(attrs.spiritual_level, t)}
                  />
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 text-muted-foreground shrink-0">
                      <Droplet className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{t("members.detail.baptized")}</p>
                      <Badge variant={attrs.baptized ? "default" : "outline"} className="mt-0.5">
                        {attrs.baptized ? t("members.columns.baptized") : t("members.columns.not_baptized")}
                      </Badge>
                    </div>
                  </div>
                  {attrs.baptized && (
                    <InfoRow
                      icon={<Calendar className="h-4 w-4" />}
                      label={t("members.detail.baptism_date")}
                      value={formatLongDate(attrs.baptism_date)}
                    />
                  )}
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 text-muted-foreground shrink-0">
                      <Building2 className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{t("members.columns.pastor")}</p>
                      <Badge variant={attrs.is_pastor ? "default" : "outline"} className="mt-0.5">
                        {attrs.is_pastor ? t("members.columns.pastor") : t("members.columns.only_member")}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <CalendarClock className="h-4 w-4" />
                    {t("members.detail.skills_availability")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">{t("members.detail.skills")}</p>
                    {skills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {skills.map((skill) => (
                          <Badge key={skill} variant="secondary">{prettifyTag(skill)}</Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">{t("members.detail.no_skills")}</p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-2">{t("members.detail.availability")}</p>
                    {availability.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {availability.map((slot) => (
                          <Badge key={slot} variant="outline">{prettifyTag(slot)}</Badge>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">{t("members.detail.no_availability")}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="employment">
            {attrs.is_employee ? (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <Briefcase className="h-4 w-4" />
                    {t("members.detail.employment_info")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoRow icon={<IdCard className="h-4 w-4" />} label={t("members.detail.employee_id")} value={attrs.employee_id} />
                  <InfoRow icon={<Briefcase className="h-4 w-4" />} label={t("members.detail.position")} value={attrs.position} />
                  <InfoRow icon={<Building2 className="h-4 w-4" />} label={t("members.detail.department")} value={attrs.department} />
                  <InfoRow
                    icon={<Calendar className="h-4 w-4" />}
                    label={t("members.detail.hire_date")}
                    value={formatLongDate(attrs.hire_date)}
                  />
                  <InfoRow
                    icon={<Wallet className="h-4 w-4" />}
                    label={t("members.detail.salary")}
                    value={attrs.salary ? formatPrice(attrs.salary) : null}
                  />
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 text-muted-foreground shrink-0">
                      <Briefcase className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{t("members.detail.employment_status")}</p>
                      {attrs.employment_status ? (
                        <Badge variant={attrs.employment_status === "active" ? "default" : "outline"} className="mt-0.5">
                          {getEmploymentStatusLabel(attrs.employment_status, t)}
                        </Badge>
                      ) : (
                        <p className="text-sm font-medium">—</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="py-10 text-center text-sm text-muted-foreground">
                  {t("members.form_fields.employment.not_employee")}
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
