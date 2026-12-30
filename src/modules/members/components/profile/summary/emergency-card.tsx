"use client";

import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import type { MemberAttributes } from "../../../types/members";
import { parseEmergencyContact, telHref } from "../../../utils/memberProfile";
import { ProfileSection } from "../profile-section";
import { EmergencyForm } from "./emergency-form";

export interface FormCardProps {
  memberId: string;
  attrs: MemberAttributes;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EmergencyCard({ memberId, attrs, isOpen, onOpenChange }: FormCardProps) {
  const { t } = useTranslation();
  const contact = parseEmergencyContact(attrs.emergency_contact);
  const isReachable = Boolean(contact.name && contact.phone);

  if (isOpen) {
    return (
      <ProfileSection title={t("members.profile.emergency.title")}>
        <EmergencyForm memberId={memberId} contact={contact} onClose={() => onOpenChange(false)} />
      </ProfileSection>
    );
  }

  return (
    <ProfileSection
      title={t("members.profile.emergency.title")}
      action={isReachable && (
        <PermissionGuard permissions={[PERMISSIONS.MEMBERS.EDIT]}>
          <Button variant="link" className="h-auto p-0 font-semibold dark:text-green-400" aria-label={t("members.profile.emergency.edit")} onClick={() => onOpenChange(true)}>
            {t("members.profile.actions.edit")}
          </Button>
        </PermissionGuard>
      )}
    >
      {isReachable ? (
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="font-semibold wrap-break-word">{contact.name}</p>
            <p className="text-muted-foreground">{[contact.relationship, contact.phone].filter(Boolean).join(", ")}</p>
          </div>
          <Button asChild variant="outline" className="h-11 sm:h-9">
            <a href={telHref(contact.phone)} aria-label={t("members.profile.emergency.call", { name: contact.name })}>{t("members.profile.actions.call")}</a>
          </Button>
        </div>
      ) : (
        <>
          <p className="text-muted-foreground">
            {contact.name ? t("members.profile.emergency.no_phone", { name: contact.name }) : t("members.profile.emergency.empty")}
          </p>
          <PermissionGuard permissions={[PERMISSIONS.MEMBERS.EDIT]}>
            <Button variant="outline" className="h-11 sm:h-9" onClick={() => onOpenChange(true)}>
              {contact.name ? t("members.profile.emergency.complete") : t("members.profile.emergency.add")}
            </Button>
          </PermissionGuard>
        </>
      )}
    </ProfileSection>
  );
}
