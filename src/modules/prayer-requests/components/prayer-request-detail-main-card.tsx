"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Heart, Mail, Phone, ShieldAlert, User } from "lucide-react";
import { PrayerRequestResource } from "../types";
import { PrayerRequestStatusBadge } from "./prayer-request-status-badge";
import { PrayerRequestVisibilityBadge } from "./prayer-request-visibility-badge";
import { PrayerRequestCategoryBadge } from "./prayer-request-category-badge";
import { PrayerRequestUrgencyBadge } from "./prayer-request-urgency-badge";

interface Props {
  request: PrayerRequestResource;
  formatDate: (val: string | null | undefined) => string;
  t: (key: string) => string;
}

export function PrayerRequestDetailMainCard({ request, formatDate, t }: Props) {
  const attrs = request.attributes;
  const member = attrs.member;
  const memberName = member
    ? member.full_name || `${member.first_name} ${member.last_name}`
    : null;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <PrayerRequestStatusBadge status={attrs.status} />
            <PrayerRequestVisibilityBadge visibility={attrs.visibility} />
            <PrayerRequestCategoryBadge category={attrs.category} />
            <PrayerRequestUrgencyBadge isUrgent={attrs.is_urgent} needsRenewal={attrs.needs_renewal} notified={Boolean(attrs.urgent_notified_at)} />
            {attrs.is_moderated && (
              <Badge variant="secondary">{t("prayer_requests.detail.moderated_badge")}</Badge>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-sm font-medium text-rose-600">
            <Heart className="h-4 w-4" />
            <span>{attrs.prayers_count}</span>
          </div>
        </div>
        <h2 className="text-xl font-semibold pt-2">{attrs.title}</h2>
      </CardHeader>

      <CardContent className="space-y-5">
        <p className="text-sm whitespace-pre-wrap leading-relaxed">{attrs.description}</p>

        <div className="border-t pt-4 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground flex items-center gap-1">
              <User className="h-3.5 w-3.5" /> {t("prayer_requests.detail.author_label")}
            </p>
            {attrs.visibility === "anonymous" && (
              <Badge variant="outline" className="text-xs gap-1 border-amber-500/40 text-amber-700 dark:text-amber-400">
                <ShieldAlert className="h-3 w-3" />
                {t("prayer_requests.detail.anonymous_pastoral_notice")}
              </Badge>
            )}
          </div>
          {memberName ? (
            <div className="space-y-1">
              <p className="font-medium text-sm">{memberName}</p>
              <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                {member?.email && <span className="flex items-center gap-1"><Mail className="h-3 w-3" /> {member.email}</span>}
                {member?.phone && <span className="flex items-center gap-1"><Phone className="h-3 w-3" /> {member.phone}</span>}
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">—</p>
          )}
        </div>

        {attrs.status === "answered" && (
          <div className="border-t pt-4 space-y-1.5">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" />
              {t("prayer_requests.detail.answered_section_title")}
              {attrs.answered_at ? ` · ${formatDate(attrs.answered_at)}` : ""}
            </p>
            <p className="text-sm whitespace-pre-wrap">
              {attrs.answered_note || t("prayer_requests.detail.no_answered_note")}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
