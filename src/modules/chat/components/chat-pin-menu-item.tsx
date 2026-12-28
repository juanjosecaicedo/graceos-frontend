"use client";

import { useState } from "react";
import { PinIcon, PinOffIcon } from "lucide-react";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { useTranslation } from "@/context/i18n-context";
import { ChatPinDialog } from "./chat-pin-dialog";
import { usePinMessage, usePins } from "../hooks/usePins";
import type { ChatMessage } from "../types";

/** «Fijar» o «Desfijar» en el menú del mensaje, solo para quien puede (en grupos, los líderes). */
export function ChatPinMenuItem({ message }: { message: ChatMessage }) {
  const { t } = useTranslation();
  const { data } = usePins(message.conversation_id);
  const unpin = usePinMessage(message.conversation_id);
  const [isOpen, setIsOpen] = useState(false);
  if (!data?.can_pin || message.is_deleted || message.type === "system") return null;
  const isPinned = data.pinned.some((p) => p.id === message.id);

  return (
    <>
      {isPinned ? (
        <DropdownMenuItem onSelect={() => unpin.mutate({ messageId: message.id, duration: null })}>
          <PinOffIcon aria-hidden="true" /> {t("chat.pin.unpin")}
        </DropdownMenuItem>
      ) : (
        <DropdownMenuItem onSelect={() => setIsOpen(true)}>
          <PinIcon aria-hidden="true" /> {t("chat.pin.action")}
        </DropdownMenuItem>
      )}
      <ChatPinDialog conversationId={message.conversation_id} messageId={message.id} open={isOpen} onOpenChange={setIsOpen} />
    </>
  );
}
