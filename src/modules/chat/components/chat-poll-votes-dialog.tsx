"use client";

import { useTranslation } from "@/context/i18n-context";
import UserAvatar from "@/components/user-avatar";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { formatMessageTime } from "./chat-time-helper";
import type { ChatPoll } from "../types/poll";

interface Props {
  poll: ChatPoll;
  voters: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Quién votó por cada opción, como en WhatsApp: los votos nunca son anónimos. */
export function ChatPollVotesDialog({ poll, voters, open, onOpenChange }: Props) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="wrap-anywhere">{poll.question}</DialogTitle>
          <DialogDescription>
            {t("chat.poll.voters", { count: voters })} · {t(poll.allows_multiple ? "chat.poll.multiple" : "chat.poll.single")}
          </DialogDescription>
        </DialogHeader>
        {poll.options.map((option) => (
          <section key={option.id} className="border-t pt-3">
            <h3 className="mb-1 flex justify-between gap-3 font-semibold">
              <span className="wrap-anywhere">{option.text}</span>
              <span className="shrink-0 font-normal text-muted-foreground">{t("chat.poll.votes", { count: option.votes.length })}</span>
            </h3>
            <ul>
              {option.votes.map((v) => (
                <li key={`${v.type}-${v.id}`} className="flex items-center gap-3 py-1.5">
                  <UserAvatar name={v.name} avatar={v.avatar} color={v.color} className="size-8" />
                  <span className="min-w-0 flex-1 truncate">{v.name}</span>
                  {v.voted_at ? <span className="text-xs text-muted-foreground">{formatMessageTime(v.voted_at)}</span> : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </DialogContent>
    </Dialog>
  );
}
