"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Pencil, Users, Calendar, Clock, Sparkles, CheckCircle2, UserCheck, UserPlus, PieChart, User, Target } from "lucide-react"
import UserAvatar from "@/components/user-avatar"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { PERMISSIONS } from "@/lib/permissions"
import { useVolunteerOpportunity, useVolunteerOpportunitySettings } from "@/modules/volunteer-opportunities/hooks/useVolunteerOpportunities"
import { VolunteerOpportunityStatusBadge } from "./volunteer-opportunity-status-badge"
import { VolunteeringDisabledBanner } from "./volunteering-disabled-banner"
import { VolunteerEnrollmentsTab } from "@/modules/volunteer-enrollments/components/volunteer-enrollments-tab"
import { formatDateTime, cn } from "@/lib/utils"
import { useTranslation } from "@/context/i18n-context"

interface VolunteerOpportunityDetailContentProps {
  opportunityId: string
}

export function VolunteerOpportunityDetailContent({ opportunityId }: VolunteerOpportunityDetailContentProps) {
  const { t } = useTranslation()
  const { data, isLoading } = useVolunteerOpportunity(opportunityId)
  const { data: settings } = useVolunteerOpportunitySettings()

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-44 w-full rounded-xl" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  const opportunity = data?.data
  if (!opportunity) {
    return <div className="py-8 text-center text-sm text-muted-foreground">{t("volunteering.opportunities.not_found")}</div>
  }

  const a = opportunity.attributes
  const percentage = a.volunteers_needed > 0
    ? Math.min(100, Math.round((a.enrolled_count / a.volunteers_needed) * 100))
    : 0

  return (
    <div className="flex flex-col gap-6">
      {settings && !settings.volunteering_enabled && <VolunteeringDisabledBanner />}

      {/* Main Opportunity Header Card */}
      <Card className="overflow-hidden border border-border/80 shadow-2xs">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between pb-4">
          <div className="flex flex-col gap-2 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <CardTitle className="text-xl font-bold tracking-tight">{a.title}</CardTitle>
              <VolunteerOpportunityStatusBadge status={a.status} label={a.status_label} />
              {a.is_full ? (
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800">
                  {t("volunteering.opportunities.detail.full_badge") || t("volunteering.opportunities.columns.full")}
                </Badge>
              ) : (
                <Badge variant="secondary" className="text-xs font-normal">
                  {t("volunteering.opportunities.detail.spots_available", { count: a.spots_remaining }) || `${a.spots_remaining} cupos disponibles`}
                </Badge>
              )}
            </div>

            {a.description && (
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line max-w-3xl">
                {a.description}
              </p>
            )}

            {a.creator?.data?.name && (
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
                <UserAvatar name={a.creator.data.name} className="size-5 shrink-0" initialsClassName="text-[10px]" />
                <span>
                  {t("volunteering.opportunities.detail.creator") || "Creado por"}: <span className="font-medium text-foreground">{a.creator.data.name}</span>
                </span>
              </div>
            )}
          </div>

          <PermissionGuard permissions={[PERMISSIONS.VOLUNTEER_OPPORTUNITIES.EDIT]}>
            <Button asChild variant="outline" size="sm" className="shrink-0">
              <Link href={`/volunteering/${opportunityId}/edit`}>
                <Pencil data-icon="inline-start" />
                {t("common.edit")}
              </Link>
            </Button>
          </PermissionGuard>
        </CardHeader>

        <CardContent className="flex flex-col gap-6 pt-0">
          {/* Key Information Chips / Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 p-3 rounded-lg bg-muted/40 border border-border/50">
            <div className="flex items-center gap-2.5 text-sm">
              <div className="p-2 rounded-md bg-background border border-border/60 text-primary shrink-0">
                <Calendar className="size-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs text-muted-foreground font-medium">{t("volunteering.opportunities.columns.dates")}</span>
                <span className="text-xs font-medium text-foreground truncate">
                  {formatDateTime(a.start_date, "dd MMM yyyy")} – {formatDateTime(a.end_date, "dd MMM yyyy")}
                </span>
              </div>
            </div>

            {a.time_commitment && (
              <div className="flex items-center gap-2.5 text-sm">
                <div className="p-2 rounded-md bg-background border border-border/60 text-primary shrink-0">
                  <Clock className="size-4" />
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-xs text-muted-foreground font-medium">{t("volunteering.opportunities.form.time_commitment_label")}</span>
                  <span className="text-xs font-medium text-foreground truncate">{a.time_commitment}</span>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2.5 text-sm">
              <div className="p-2 rounded-md bg-background border border-border/60 text-primary shrink-0">
                <Users className="size-4" />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-xs text-muted-foreground font-medium">{t("volunteering.opportunities.columns.volunteers")}</span>
                <span className="text-xs font-medium text-foreground truncate">
                  {a.enrolled_count} / {a.volunteers_needed} {t("volunteering.opportunities.detail.enrolled") || "Inscritos"}
                </span>
              </div>
            </div>
          </div>

          {/* Progress & Capacity Bar Section */}
          <div className="flex flex-col gap-3 p-4 rounded-xl bg-card border border-border/80 shadow-2xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2">
                <PieChart className="size-4 text-primary" />
                <h4 className="text-sm font-semibold text-foreground">
                  {t("volunteering.opportunities.detail.progress_title") || "Progreso de vinculación de voluntarios"}
                </h4>
              </div>
              <span className={cn(
                "text-sm font-bold",
                a.is_full ? "text-emerald-600 dark:text-emerald-400" : "text-primary"
              )}>
                {percentage}%
              </span>
            </div>

            {/* Progress Bar */}
            <Progress
              value={percentage}
              className="h-2.5 bg-muted/80"
              indicatorClassName={cn(
                a.is_full
                  ? "bg-emerald-500 dark:bg-emerald-400"
                  : percentage >= 80
                    ? "bg-amber-500 dark:bg-amber-400"
                    : "bg-primary"
              )}
            />

            {/* Capacity Stat Cards Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-1">
              <div className="flex flex-col gap-0.5 p-2.5 rounded-lg bg-muted/30 border border-border/40">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <UserCheck className="size-3.5 text-emerald-500 shrink-0" />
                  {t("volunteering.opportunities.detail.enrolled") || "Inscritos"}
                </span>
                <span className="text-lg font-bold text-foreground">{a.enrolled_count}</span>
              </div>

              <div className="flex flex-col gap-0.5 p-2.5 rounded-lg bg-muted/30 border border-border/40">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Target className="size-3.5 text-primary shrink-0" />
                  {t("volunteering.opportunities.detail.needed") || "Requeridos"}
                </span>
                <span className="text-lg font-bold text-foreground">{a.volunteers_needed}</span>
              </div>

              <div className="flex flex-col gap-0.5 p-2.5 rounded-lg bg-muted/30 border border-border/40">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <UserPlus className="size-3.5 text-amber-500 shrink-0" />
                  {t("volunteering.opportunities.detail.remaining") || "Disponibles"}
                </span>
                <span className="text-lg font-bold text-foreground">{a.spots_remaining}</span>
              </div>

              <div className="flex flex-col gap-0.5 p-2.5 rounded-lg bg-muted/30 border border-border/40">
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <PieChart className="size-3.5 text-indigo-500 shrink-0" />
                  {t("volunteering.opportunities.detail.coverage") || "Cobertura"}
                </span>
                <span className="text-lg font-bold text-foreground">{percentage}%</span>
              </div>
            </div>
          </div>

          {/* Required Skills Section */}
          {a.required_skills && a.required_skills.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-amber-500 shrink-0" />
                <p className="text-xs font-semibold text-foreground uppercase tracking-wider">
                  {t("volunteering.opportunities.form.required_skills_label")}
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {a.required_skills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="gap-1 px-2.5 py-1 text-xs font-normal">
                    <CheckCircle2 className="size-3 text-primary/80 shrink-0" />
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Enrollments Tab Table Section */}
      <Card className="border border-border/80 shadow-2xs">
        <CardHeader>
          <CardTitle className="text-base font-semibold">{t("volunteering.enrollments.section_title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <VolunteerEnrollmentsTab opportunityId={opportunityId} />
        </CardContent>
      </Card>
    </div>
  )
}
