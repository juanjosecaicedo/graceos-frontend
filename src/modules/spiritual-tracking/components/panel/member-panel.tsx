"use client";

import Link from "next/link";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import type { SpiritualTrackingResource } from "../../types";
import { BackgroundBreakdown } from "./background-breakdown";
import { LevelField } from "./level-field";
import { ParticipationBreakdown } from "./participation-breakdown";

export function MemberPanel({ member }: { member: SpiritualTrackingResource }) {
  const { t, locale } = useTranslation();
  const { full_name, avatar_url, color, membership_date, baptized, spiritual_breakdown } = member.attributes;
  const details = [
    membership_date && t("spiritual_tracking_page.member.member_since", { year: membership_date.slice(0, 4) }),
    t(`spiritual_tracking_page.member.${baptized ? "baptized" : "not_baptized"}`),
  ].filter(Boolean);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3.5">
        <UserAvatar name={full_name} color={color} avatar={avatar_url} className="size-12 shrink-0" initialsClassName="text-base" />
        <div className="min-w-0">
          <h2 className="text-lg leading-snug font-semibold text-balance">{full_name}</h2>
          <p className="text-sm text-muted-foreground">{details.join(", ")}</p>
        </div>
      </div>
      <LevelField key={member.id} member={member} />
      <ParticipationBreakdown attributes={member.attributes} />
      <BackgroundBreakdown breakdown={spiritual_breakdown} />
      <div className="flex flex-col gap-2">
        <PermissionGuard permissions={[PERMISSIONS.PASTORAL_VISITS.CREATE]}>
          <Button asChild size="lg">
            <Link href={`/${locale}/pastoral-visits/create?member_id=${member.id}`}>{t("spiritual_tracking_page.actions.schedule_visit")}</Link>
          </Button>
        </PermissionGuard>
        <PermissionGuard permissions={[PERMISSIONS.MEMBERS.VIEW]}>
          <Button asChild size="lg" variant="outline">
            <Link href={`/${locale}/members/${member.id}`}>{t("spiritual_tracking_page.actions.view_member")}</Link>
          </Button>
        </PermissionGuard>
      </div>
    </div>
  );
}
