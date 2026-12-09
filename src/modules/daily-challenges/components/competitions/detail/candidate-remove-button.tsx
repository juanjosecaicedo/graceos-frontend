"use client";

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

interface Props {
  name: string;
  disabled: boolean;
  onConfirm: () => void;
}

/** "Quitar": withdraws an inappropriate application and voids its votes, after confirming. */
export function CandidateRemoveButton({ name, disabled, onConfirm }: Props) {
  const { t } = useTranslation();
  const k = (key: string) => t(`daily_challenges.competitions.candidates.${key}`, { name });

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="sm" className="text-destructive" disabled={disabled}>{k("remove")}</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{k("remove_title")}</AlertDialogTitle>
          <AlertDialogDescription>{k("remove_description")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={onConfirm}>{k("remove")}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
