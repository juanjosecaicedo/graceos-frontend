"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Pencil, Users, Calendar, Clock } from "lucide-react"
import { PermissionGuard } from "@/components/auth/permission-guard"
import { PERMISSIONS } from "@/lib/permissions"
import { useVolunteerOpportunity, useVolunteerOpportunitySettings } from "@/modules/volunteer-opportunities/hooks/useVolunteerOpportunities"
import { VolunteerOpportunityStatusBadge } from "./volunteer-opportunity-status-badge"
import { VolunteeringDisabledBanner } from "./volunteering-disabled-banner"
import { VolunteerEnrollmentsTab } from "@/modules/volunteer-enrollments/components/volunteer-enrollments-tab"
import { formatDateTime } from "@/lib/utils"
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
      <div className="space-y-4">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    )
  }

  const opportunity = data?.data
  if (!opportunity) {
    return <div className="py-8 text-center text-sm text-muted-foreground">{t("volunteering.opportunities.not_found")}</div>
  }

  const a = opportunity.attributes

  return (
    <div className="space-y-6">
      {settings && !settings.volunteering_enabled && <VolunteeringDisabledBanner />}

      <Card>
        <CardHeader className="flex-row items-start justify-between gap-2">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <CardTitle>{a.title}</CardTitle>
              <VolunteerOpportunityStatusBadge status={a.status} label={a.status_label} />
              {a.is_full && (
                <Badge variant="outline" className="text-muted-foreground">{t("volunteering.opportunities.columns.full")}</Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground">{a.description}</p>
          </div>
          <PermissionGuard permissions={[PERMISSIONS.VOLUNTEER_OPPORTUNITIES.EDIT]}>
            <Button asChild variant="outline" size="sm">
              <Link href={`/volunteering/${opportunityId}/edit`}>
                <Pencil className="mr-2 h-4 w-4" />
                {t("common.edit")}
              </Link>
            </Button>
          </PermissionGuard>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <span>
                {formatDateTime(a.start_date, "dd MMM yyyy")} – {formatDateTime(a.end_date, "dd MMM yyyy")}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>
                {t("volunteering.opportunities.detail.volunteers_count")
                  .replace("{enrolled}", String(a.enrolled_count))
                  .replace("{needed}", String(a.volunteers_needed))}
              </span>
            </div>
            {a.time_commitment && (
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span>{a.time_commitment}</span>
              </div>
            )}
          </div>

          {a.required_skills.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                {t("volunteering.opportunities.form.required_skills_label")}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {a.required_skills.map((skill) => (
                  <Badge key={skill} variant="secondary">{skill}</Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("volunteering.enrollments.section_title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <VolunteerEnrollmentsTab opportunityId={opportunityId} />
        </CardContent>
      </Card>
    </div>
  )
}
