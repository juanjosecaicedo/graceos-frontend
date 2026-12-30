"use client";

import Link from "next/link";
import { Camera, ChevronLeft } from "lucide-react";
import { cn } from "cn";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import type { MemberAttributes } from "../../types/members";
import { formatLongDate } from "../../utils/memberDetailHelpers";
import { getMemberStatusLabel, yearsSince } from "../../utils/memberProfile";
import { MemberAvatarDialog } from "../avatar/member-avatar-dialog";
import { ProfileActions } from "./actions/profile-actions";

export function ProfileHeader({ memberId, attrs }: { memberId: string; attrs: MemberAttributes }) {
  const { t, locale } = useTranslation();
  const age = yearsSince(attrs.birth_date);
  const seniority = yearsSince(attrs.membership_date) ?? 0;
  const details = [
    age !== null && t("members.profile.header.age", { age }),
    seniority > 1 && t("members.profile.header.member_for_years", { years: seniority }),
    seniority === 1 && t("members.profile.header.member_for_one_year"),
    seniority < 1 && attrs.membership_date && t("members.profile.header.member_since", { date: formatLongDate(attrs.membership_date, locale) ?? "" }),
  ].filter(Boolean);

  return (
    <header className="flex flex-col gap-2">
      {/* The breadcrumbs only show the current page on a phone. */}
      <Button asChild variant="ghost" className="-ml-2 h-11 self-start text-muted-foreground md:hidden">
        <Link href="/members"><ChevronLeft aria-hidden="true" />{t("members.title")}</Link>
      </Button>
      <div className="flex flex-wrap items-center gap-5">
        <div className="relative shrink-0">
          <UserAvatar className="size-19" initialsClassName="text-2xl" name={attrs.full_name} color={attrs.color} avatar={attrs.avatar_url} />
          <PermissionGuard permissions={[PERMISSIONS.MEMBERS.EDIT]}>
            <MemberAvatarDialog
              memberId={memberId}
              attrs={attrs}
              trigger={
                <Button variant="outline" size="icon" aria-label={t("members.avatar.change")} className="absolute -right-2 -bottom-2 rounded-full dark:bg-background">
                  <Camera />
                </Button>
              }
            />
          </PermissionGuard>
        </div>
        <div className="flex min-w-0 flex-1 basis-60 flex-col gap-1.5">
          <h1 className="text-2xl leading-tight font-bold tracking-tight text-balance wrap-break-word sm:text-3xl">{attrs.full_name}</h1>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className={cn("flex items-center gap-1.5 font-semibold", attrs.status === "active" && "text-primary dark:text-green-400")}>
              <span className="size-2 rounded-full bg-current" aria-hidden="true" />
              {getMemberStatusLabel(attrs, t)}
            </span>
            {details.map((detail) => <span key={String(detail)}>{detail}</span>)}
            {attrs.is_pastor && <Badge variant="outline">{t("members.detail.pastor")}</Badge>}
            {attrs.is_visitor && <Badge variant="outline">{t("members.detail.visitor")}</Badge>}
          </div>
        </div>
        <ProfileActions memberId={memberId} attrs={attrs} />
      </div>
    </header>
  );
}
