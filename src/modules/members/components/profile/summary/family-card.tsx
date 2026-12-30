"use client";

import { PermissionGuard } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useMemberFamily } from "../../../hooks/useMemberFamily";
import { ProfileSection } from "../profile-section";
import type { FormCardProps } from "./emergency-card";
import { FamilyList } from "./family-list";
import { LinkFamilyForm } from "./link-family-form";

export function FamilyCard({ memberId, attrs, isOpen, onOpenChange }: FormCardProps) {
  const { t } = useTranslation();
  const { data, isLoading } = useMemberFamily(memberId);
  const family = data?.data.family?.data;

  if (isLoading) return <Skeleton className="h-36 rounded-xl" />;

  return (
    <ProfileSection title={family?.attributes.name ?? t("members.profile.family.title")}>
      {family && <FamilyList memberId={memberId} members={family.attributes.members ?? []} />}
      {!family && isOpen && <LinkFamilyForm memberId={memberId} attrs={attrs} onClose={() => onOpenChange(false)} />}
      {!family && !isOpen && (
        <>
          <p className="text-muted-foreground">{t("members.profile.family.empty")}</p>
          <PermissionGuard permissions={[PERMISSIONS.MEMBERS.EDIT]}>
            <Button variant="outline" className="h-11 sm:h-9" onClick={() => onOpenChange(true)}>{t("members.profile.family.link")}</Button>
          </PermissionGuard>
        </>
      )}
    </ProfileSection>
  );
}
