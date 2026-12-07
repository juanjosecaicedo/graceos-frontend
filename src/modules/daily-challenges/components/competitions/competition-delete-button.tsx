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
import { useGroupCompetitionMutations } from "../../hooks/useGroupCompetitionMutations";

export function CompetitionDeleteButton({ id, name }: { id: string; name: string }) {
  const { t } = useTranslation();
  const { destroy } = useGroupCompetitionMutations();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label={t("daily_challenges.competitions.delete", { name })}>
          <Trash2 />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("daily_challenges.competitions.delete_title")}</AlertDialogTitle>
          <AlertDialogDescription>{t("daily_challenges.competitions.delete_description", { name })}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction variant="destructive" onClick={() => destroy.mutate(id)}>
            {t("daily_challenges.competitions.delete_confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
