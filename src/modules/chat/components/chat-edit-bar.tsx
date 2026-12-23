"use client";

import { PencilIcon, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import type { ChatMessage } from "../types";

interface Props {
  message: ChatMessage;
  onCancel: () => void;
}

/** «Editar mensaje» sobre el campo, con el texto original y una forma de salir. */
export function ChatEditBar({ message, onCancel }: Props) {
  const { t } = useTranslation();

  return (
    <div className="mx-2 mt-2 flex items-center gap-2.5 rounded-xl bg-primary/10 py-1.5 pl-3 dark:bg-primary/25">
      <PencilIcon className="size-4.5 shrink-0 text-primary dark:text-foreground" aria-hidden="true" />
      <div className="min-w-0 flex-1" aria-live="polite">
        <p className="truncate text-xs font-semibold text-primary dark:text-foreground">{t("chat.edit.editing")}</p>
        <p className="truncate text-[13px] text-foreground/75">{message.body}</p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={onCancel}
        aria-label={t("chat.edit.cancel")}
        className="size-11 shrink-0 text-muted-foreground hover:text-foreground"
      >
        <XIcon className="size-4" aria-hidden="true" />
      </Button>
    </div>
  );
}
