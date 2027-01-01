"use client";

import { ArrowUpIcon, CheckIcon, Loader2Icon } from "lucide-react";
import { useTranslation } from "@/context/i18n-context";
import { Button } from "@/components/ui/button";

interface ChatSendButtonProps {
  onClick: () => void;
  disabled: boolean;
  isSending: boolean;
  /** Guardar la edición de un mensaje en vez de enviar uno nuevo. */
  editing: boolean;
}

/** Enviar el mensaje, o guardar su edición. */
export function ChatSendButton({ onClick, disabled, isSending, editing }: ChatSendButtonProps) {
  const { t } = useTranslation();
  const label = t(editing ? "chat.edit.save" : "chat.input.send_tooltip");
  return (
    <Button type="button" size="icon" onClick={onClick} disabled={disabled} title={label} aria-label={label}
      className="size-11 shrink-0 rounded-[13px]">
      {isSending ? <Loader2Icon className="size-5 animate-spin" /> : editing ? <CheckIcon className="size-5" /> : <ArrowUpIcon className="size-5" />}
    </Button>
  );
}
