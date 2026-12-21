"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import UserAvatar from "@/components/user-avatar";
import { Calendar, Landmark, Mail, MapPin, Pencil, Phone, QrCode } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import type { MemberAttributes } from "@/modules/members/types/members";
import { useRegenerateMemberCard } from "../hooks/useRegenerateMemberCard";
import { MemberAvatarActions } from "./avatar/member-avatar-actions";
import { MemberAvatarTypeBadge } from "./avatar/member-avatar-type-badge";
import {
  formatLongDate,
  getLevelLabel,
  getLevelVariant,
  getStatusLabel,
  getStatusVariant,
} from "../utils/memberDetailHelpers";

export function MemberInfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string | null;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 text-muted-foreground shrink-0">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-sm font-medium wrap-break-word">{value}</p>
      </div>
    </div>
  );
}

export function MemberDetailSidebar({
  memberId,
  attrs,
}: {
  memberId: string;
  attrs: MemberAttributes;
}) {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const regenerateCard = useRegenerateMemberCard();

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center text-center gap-3">
            <UserAvatar className="size-24" initialsClassName="text-2xl" name={attrs.full_name} color={attrs.color} avatar={attrs.avatar_url ?? undefined} />
            <MemberAvatarTypeBadge type={attrs.avatar_type} />
            <div className="space-y-1">
              <p className="font-bold text-lg leading-tight">{attrs.full_name}</p>
              <div className="flex flex-wrap justify-center gap-1.5">
                <Badge variant={getStatusVariant(attrs.status)}>{getStatusLabel(attrs.status, t)}</Badge>
                {attrs.spiritual_level && (
                  <Badge variant={getLevelVariant(attrs.spiritual_level)}>
                    {getLevelLabel(attrs.spiritual_level, t)}
                  </Badge>
                )}
                {attrs.is_pastor && <Badge variant="outline">{t("members.detail.pastor")}</Badge>}
                {attrs.is_visitor && <Badge variant="outline">{t("members.detail.visitor")}</Badge>}
              </div>
            </div>
            <Separator />
            <div className="w-full space-y-3 text-left">
              <MemberInfoRow icon={<Mail className="h-4 w-4" />} label={t("members.detail.email")} value={attrs.email} />
              <MemberInfoRow icon={<Phone className="h-4 w-4" />} label={t("members.detail.phone")} value={attrs.phone} />
              <MemberInfoRow icon={<MapPin className="h-4 w-4" />} label={t("members.detail.address")} value={attrs.address} />
              <MemberInfoRow icon={<Landmark className="h-4 w-4" />} label={t("members.detail.church")} value={attrs.church?.data?.name} />
              <MemberInfoRow icon={<Calendar className="h-4 w-4" />} label={t("members.detail.membership_date")} value={formatLongDate(attrs.membership_date, locale)} />
            </div>
            <PermissionGuard permissions={[PERMISSIONS.MEMBERS.EDIT]}>
              <Separator />
              <div className="w-full space-y-2">
                <Button className="w-full" variant="outline" size="sm" onClick={() => router.push(`/members/${memberId}/edit`)}><Pencil className="mr-2 h-3.5 w-3.5" />{t("members.detail.edit_member")}</Button>
                <Button className="w-full" variant="outline" size="sm" disabled={regenerateCard.isPending} onClick={() => regenerateCard.mutate(memberId)}><QrCode className="mr-2 h-3.5 w-3.5" />{t("members.detail.regenerate_card")}</Button>
                <MemberAvatarActions memberId={memberId} attrs={attrs} />
              </div>
            </PermissionGuard>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

