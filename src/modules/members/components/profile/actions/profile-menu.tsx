"use client";

import { useState } from "react";
import { MoreHorizontal, QrCode, Trash2, UserRoundX } from "lucide-react";
import { usePermissions } from "@/components/auth/permission-guard";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import type { MemberAttributes } from "../../../types/members";
import { MemberAvatarRemoveDialog } from "../../avatar/member-avatar-remove-dialog";
import { DeleteMemberDialog } from "./delete-member-dialog";
import { RegenerateCardDialog } from "./regenerate-card-dialog";

/** What is seldom done or hard to undo; each one asks before acting. */
export function ProfileMenu({ memberId, attrs }: { memberId: string; attrs: MemberAttributes }) {
  const { t } = useTranslation();
  const { hasPermission } = usePermissions();
  const [dialog, setDialog] = useState<"card" | "avatar" | "delete" | null>(null);
  const canEdit = hasPermission(PERMISSIONS.MEMBERS.EDIT);
  const canDelete = hasPermission(PERMISSIONS.MEMBERS.DELETE);
  const hasPicture = Boolean(attrs.avatar_type && attrs.avatar_type !== "initials");
  const dialogProps = (name: typeof dialog) => ({
    memberId,
    open: dialog === name,
    onOpenChange: (open: boolean) => setDialog(open ? name : null),
  });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" className="size-11 sm:size-10" aria-label={t("members.profile.actions.more")}>
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64 *:data-[slot=dropdown-menu-item]:min-h-10">
          {canEdit && (
            <DropdownMenuItem onSelect={() => setDialog("card")}><QrCode />{t("members.profile.card.action")}</DropdownMenuItem>
          )}
          {canEdit && hasPicture && (
            <DropdownMenuItem onSelect={() => setDialog("avatar")}>
              <UserRoundX />{t(attrs.avatar_type === "photo" ? "members.avatar.remove_photo" : "members.avatar.remove_avatar")}
            </DropdownMenuItem>
          )}
          {canEdit && canDelete && <DropdownMenuSeparator />}
          {canDelete && (
            <DropdownMenuItem onSelect={() => setDialog("delete")}><Trash2 />{t("members.profile.delete.action")}</DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <RegenerateCardDialog {...dialogProps("card")} name={attrs.first_name} />
      {hasPicture && <MemberAvatarRemoveDialog {...dialogProps("avatar")} type={attrs.avatar_type} />}
      <DeleteMemberDialog {...dialogProps("delete")} name={attrs.full_name} />
    </>
  );
}
