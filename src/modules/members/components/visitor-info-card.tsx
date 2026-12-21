"use client";

import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import UserAvatar from "@/components/user-avatar";
import { Calendar, Mail, MapPin, Phone, UserCheck } from "lucide-react";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useMembersMutations } from "@/modules/members/hooks/useMembersMutations";
import { useTranslation } from "@/context/i18n-context";
import type { MemberResource } from "@/modules/members/types/members";

export function VisitorInfoCard({
  member,
  isLoading,
}: {
  member?: MemberResource;
  isLoading: boolean;
}) {
  const router = useRouter();
  const { t } = useTranslation();
  const { convertToMember } = useMembersMutations();

  const handleConvert = async () => {
    if (!member) return;
    await convertToMember.mutateAsync(member.id);
    router.push(`/members/${member.id}`);
  };

  return (
    <Card>
      <CardContent className="pt-6">
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-16 rounded-full mx-auto" />
            <Skeleton className="h-5 w-3/4 mx-auto" />
            <Skeleton className="h-4 w-1/2 mx-auto" />
          </div>
        ) : member ? (
          <div className="flex flex-col items-center text-center gap-3">
            <UserAvatar className="size-16 text-xl" name={member.attributes.full_name} color={member.attributes.color} avatar={member.attributes.avatar_url ?? undefined} />
            <div>
              <p className="font-semibold text-lg">{member.attributes.full_name}</p>
              <Badge variant="secondary" className="mt-1">{t("members.detail.visitor")}</Badge>
            </div>
            <Separator />
            <div className="w-full space-y-2 text-sm text-left">
              {member.attributes.email && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="h-4 w-4 shrink-0" />
                  <span className="truncate">{member.attributes.email}</span>
                </div>
              )}
              {member.attributes.phone && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="h-4 w-4 shrink-0" />
                  <span>{member.attributes.phone}</span>
                </div>
              )}
              {member.attributes.address && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span>{member.attributes.address}</span>
                </div>
              )}
              {member.attributes.membership_date && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-4 w-4 shrink-0" />
                  <span>{member.attributes.membership_date}</span>
                </div>
              )}
            </div>
            {member.attributes.is_visitor && (
              <PermissionGuard permissions={[PERMISSIONS.MEMBERS.EDIT]}>
                <Separator />
                <Button className="w-full" size="sm" onClick={handleConvert} disabled={convertToMember.isPending}>
                  <UserCheck className="mr-2 h-4 w-4" />
                  {convertToMember.isPending ? t("common.saving") : t("members.visitors.actions.convert_to_member")}
                </Button>
              </PermissionGuard>
            )}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

