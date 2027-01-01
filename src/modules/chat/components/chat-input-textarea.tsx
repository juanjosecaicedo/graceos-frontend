"use client";

import type { ComponentProps, RefObject } from "react";

interface ChatInputTextareaProps extends Omit<ComponentProps<"textarea">, "ref"> {
  textareaRef: RefObject<HTMLTextAreaElement | null>;
  /** La lista de @ abierta y la persona marcada, para lectores de pantalla. */
  mentionOpen: boolean;
  mentionActive: number;
}

/** El campo del mensaje; con la lista de @ abierta actúa como un combobox. */
export function ChatInputTextarea({ textareaRef, mentionOpen, mentionActive, ...props }: ChatInputTextareaProps) {
  return (
    <textarea
      ref={textareaRef}
      rows={1}
      role="combobox"
      aria-autocomplete="list"
      aria-expanded={mentionOpen}
      aria-controls={mentionOpen ? "chat-mention-list" : undefined}
      aria-activedescendant={mentionOpen ? `chat-mention-${mentionActive}` : undefined}
      className="max-h-40 min-h-11 min-w-0 flex-1 resize-none bg-transparent px-1.5 py-2.5 text-base leading-6 outline-hidden placeholder:text-muted-foreground md:text-[15px]"
      {...props}
    />
  );
}
