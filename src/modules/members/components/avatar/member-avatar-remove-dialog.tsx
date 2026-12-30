"use client";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useTranslation } from "@/context/i18n-context";
import { useMemberAvatarMutations } from "@/modules/members/hooks/useMemberAvatarMutations";
import type { MemberAvatarType } from "@/modules/members/types/avatar";

interface MemberAvatarRemoveDialogProps {
  memberId: string;
  type: MemberAvatarType;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MemberAvatarRemoveDialog({ memberId, type, open, onOpenChange }: MemberAvatarRemoveDialogProps) {
  const { t } = useTranslation();
  const { remove } = useMemberAvatarMutations(memberId);
  const isPhoto = type === "photo";

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{isPhoto ? t("members.avatar.remove_photo_title") : t("members.avatar.remove_avatar_title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {isPhoto ? t("members.avatar.remove_photo_description") : t("members.avatar.remove_avatar_description")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction disabled={remove.isPending} onClick={() => remove.mutate()}>{t("members.avatar.remove_confirm")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
