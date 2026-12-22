"use client";

import React from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardHeader, CardTitle } from "@/components/ui/card";
import { Pencil } from "lucide-react";
import UserAvatar from "@/components/user-avatar";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { VolunteerOpportunityAttributes } from "../types";
import { VolunteerOpportunityStatusBadge } from "./volunteer-opportunity-status-badge";
import { useTranslation } from "@/context/i18n-context";

interface VolunteerOpportunityDetailHeaderProps {
  attributes: VolunteerOpportunityAttributes;
  opportunityId: string;
}

export function VolunteerOpportunityDetailHeader({
  attributes: a,
  opportunityId,
}: VolunteerOpportunityDetailHeaderProps) {
  const { t, locale } = useTranslation();

  return (
    <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between pb-4">
      <div className="flex flex-col gap-2 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <CardTitle className="text-xl font-bold tracking-tight">{a.title}</CardTitle>
          <VolunteerOpportunityStatusBadge status={a.status} label={a.status_label} />
          {a.is_full ? (
            <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800">
              {t("volunteering.opportunities.columns.full")}
            </Badge>
          ) : (
            <Badge variant="secondary" className="text-xs font-normal">
              {t("volunteering.opportunities.detail.spots_available", { count: a.spots_remaining })}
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
            <UserAvatar name={a.creator.data.name} avatar={a.creator.data.avatar} className="size-5 shrink-0" initialsClassName="text-[10px]" />
            <span>
              {t("volunteering.opportunities.detail.creator")}: <span className="font-medium text-foreground">{a.creator.data.name}</span>
            </span>
          </div>
        )}
      </div>

      <PermissionGuard permissions={[PERMISSIONS.VOLUNTEER_OPPORTUNITIES.EDIT]}>
        <Button asChild variant="outline" size="sm" className="shrink-0">
          <Link href={`/${locale}/volunteering/${opportunityId}/edit`}>
            <Pencil data-icon="inline-start" />
            {t("common.edit")}
          </Link>
        </Button>
      </PermissionGuard>
    </CardHeader>
  );
}

