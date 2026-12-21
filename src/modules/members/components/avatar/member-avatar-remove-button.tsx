"use client";

import { Trash2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useMemberAvatarMutations } from "@/modules/members/hooks/useMemberAvatarMutations";
import type { MemberAvatarType } from "@/modules/members/types/avatar";

export function MemberAvatarRemoveButton({ memberId, type }: { memberId: string; type: MemberAvatarType }) {
  const { t } = useTranslation();
  const { remove } = useMemberAvatarMutations(memberId);
  const isPhoto = type === "photo";

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button className="w-full text-destructive hover:text-destructive" variant="outline" size="sm" disabled={remove.isPending}>
          <Trash2 className="mr-2 h-3.5 w-3.5" />
          {isPhoto ? t("members.avatar.remove_photo") : t("members.avatar.remove_avatar")}
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{isPhoto ? t("members.avatar.remove_photo_title") : t("members.avatar.remove_avatar_title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {isPhoto ? t("members.avatar.remove_photo_description") : t("members.avatar.remove_avatar_description")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction onClick={() => remove.mutate()}>{t("members.avatar.remove_confirm")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
