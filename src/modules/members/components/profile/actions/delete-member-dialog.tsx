"use client";

import { useRouter } from "next/navigation";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useTranslation } from "@/context/i18n-context";
import { useMembersMutations } from "../../../hooks/useMembersMutations";
import type { ProfileDialogProps } from "./regenerate-card-dialog";

export function DeleteMemberDialog({ memberId, name, open, onOpenChange }: ProfileDialogProps & { name: string }) {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { destroy } = useMembersMutations();

  const remove = () => destroy.mutate(memberId, { onSuccess: () => router.push(`/${locale}/members`) });

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("members.profile.delete.title", { name })}</AlertDialogTitle>
          <AlertDialogDescription>{t("members.profile.delete.description")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" disabled={destroy.isPending} onClick={remove}>{t("members.profile.delete.confirm")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
