"use client";

import Link from "next/link";
import { MessageCircle, Phone } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import type { MemberAttributes } from "../../../types/members";
import { telHref, whatsappHref } from "../../../utils/memberProfile";
import { ProfileMenu } from "./profile-menu";

const BUTTON = "h-11 flex-auto px-3.5 sm:h-10 sm:flex-none";

export function ProfileActions({ memberId, attrs }: { memberId: string; attrs: MemberAttributes }) {
  const { t, locale } = useTranslation();

  return (
    <div className="flex w-full flex-wrap gap-2 sm:w-auto">
      {attrs.phone && (
        <>
          <Button asChild variant="outline" className={BUTTON}>
            <a href={whatsappHref(attrs.phone)} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" />WhatsApp</a>
          </Button>
          <Button asChild variant="outline" className={BUTTON}>
            <a href={telHref(attrs.phone)}><Phone aria-hidden="true" />{t("members.profile.actions.call")}</a>
          </Button>
        </>
      )}
      <PermissionGuard permissions={[PERMISSIONS.MEMBERS.EDIT]}>
        <Button asChild variant="outline" className={BUTTON}>
          <Link href={`/${locale}/members/${memberId}/edit`}>{t("members.profile.actions.edit")}</Link>
        </Button>
      </PermissionGuard>
      <PermissionGuard permissions={[PERMISSIONS.PASTORAL_VISITS.CREATE]}>
        <Button asChild className={`${BUTTON} basis-[calc(100%-3.5rem)] font-semibold sm:basis-auto`}>
          <Link href={`/${locale}/pastoral-visits/create?member_id=${memberId}`}>{t("members.profile.actions.schedule_visit")}</Link>
        </Button>
      </PermissionGuard>
      <PermissionGuard permissions={[PERMISSIONS.MEMBERS.EDIT, PERMISSIONS.MEMBERS.DELETE]}>
        <ProfileMenu memberId={memberId} attrs={attrs} />
      </PermissionGuard>
    </div>
  );
}
