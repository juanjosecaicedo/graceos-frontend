"use client";

import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { toast } from "@/lib/toast";
import { chatApi } from "@/modules/chat/api/chatApi";
import { ConversationAvatar } from "@/modules/chat/components/conversation-avatar";
import { useConversations } from "@/modules/chat/hooks/useConversations";
import { getConversationTitle } from "@/modules/chat/utils/conversation-display";

interface NewsShareChatDialogProps {
  message: string;
  onClose: () => void;
  onShared: () => void;
}

export function NewsShareChatDialog({ message, onClose, onShared }: NewsShareChatDialogProps) {
  const { t } = useTranslation();
  const { conversations, isLoading } = useConversations({ enableListener: false });
  const send = useMutation<unknown, Error, number>({
    mutationFn: (conversation_id) => chatApi.sendMessage(conversation_id, { body: message }),
    onError: (error) => toast.error(t("news.share.chat_error"), { description: error.message }),
    onSuccess: () => {
      toast.success(t("news.share.chat_sent"));
      onShared();
      onClose();
    },
  });

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("news.share.chat_title")}</DialogTitle>
          <DialogDescription>{t("news.share.chat_description")}</DialogDescription>
        </DialogHeader>
        <div className="-mx-2 flex max-h-80 flex-col overflow-y-auto">
          {isLoading && <Skeleton className="mx-2 h-12" />}
          {!isLoading && conversations.length === 0 && (
            <p className="px-2 text-sm text-muted-foreground">{t("news.share.chat_empty")}</p>
          )}
          {conversations.map((conversation) => (
            <button
              key={conversation.id}
              type="button"
              disabled={send.isPending}
              onClick={() => send.mutate(conversation.id)}
              className="flex items-center gap-3 rounded-md p-2 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
            >
              <ConversationAvatar conversation={conversation} />
              <span className="min-w-0 truncate font-medium">
                {getConversationTitle(conversation, t("news.share.chat_untitled"))}
              </span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
