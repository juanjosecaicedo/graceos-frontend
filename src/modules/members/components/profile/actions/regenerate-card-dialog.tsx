"use client";

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useTranslation } from "@/context/i18n-context";
import { useRegenerateMemberCard } from "../../../hooks/useRegenerateMemberCard";

export interface ProfileDialogProps {
  memberId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function RegenerateCardDialog({ memberId, name, open, onOpenChange }: ProfileDialogProps & { name: string }) {
  const { t } = useTranslation();
  const { mutate, isPending } = useRegenerateMemberCard();

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("members.profile.card.title", { name })}</AlertDialogTitle>
          <AlertDialogDescription>{t("members.profile.card.description")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("members.profile.card.keep")}</AlertDialogCancel>
          <AlertDialogAction disabled={isPending} onClick={() => mutate(memberId)}>{t("members.profile.card.confirm")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
