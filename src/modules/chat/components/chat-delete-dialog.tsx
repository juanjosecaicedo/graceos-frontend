"use client";

import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeleteChatMessage } from "../hooks/useDeleteChatMessage";
import type { ChatMessage, DeleteScope } from "../types";

interface Props {
  message: ChatMessage;
  conversationId: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ChatDeleteDialog({ message, conversationId, open, onOpenChange }: Props) {
  const { t } = useTranslation();
  const remove = useDeleteChatMessage(conversationId);
  const forEveryone = Boolean(message.can_delete_for_everyone);

  const run = (scope: DeleteScope) =>
    remove.mutate({ message, scope }, { onSuccess: () => onOpenChange(false) });

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("chat.delete.title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t(forEveryone ? "chat.delete.description_everyone" : "chat.delete.description_me")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="sm:flex-wrap">
          <AlertDialogCancel disabled={remove.isPending}>{t("chat.delete.cancel")}</AlertDialogCancel>
          <Button type="button" variant="outline" disabled={remove.isPending} onClick={() => run("me")}>
            {t("chat.delete.for_me")}
          </Button>
          {forEveryone ? (
            <Button type="button" variant="destructive" disabled={remove.isPending} onClick={() => run("everyone")}>
              {t("chat.delete.for_everyone")}
            </Button>
          ) : null}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
