"use client";

import { useState } from "react";
import { PinIcon } from "lucide-react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import { usePins } from "../hooks/usePins";
import { plainText } from "../utils/format-text";
import type { ChatPin } from "../types/poll";

interface Props {
  conversationId: number;
  onJumpTo: (messageId: number) => void;
}

const preview = (pin: ChatPin, poll: string) =>
  pin.type === "poll" ? `📊 ${pin.body ?? poll}` : plainText(pin.body ?? "");

/** Los mensajes fijados arriba del chat: toca para ir al mensaje; con varios, pasa al siguiente. */
export function ChatPinnedBar({ conversationId, onJumpTo }: Props) {
  const { t } = useTranslation();
  const { data } = usePins(conversationId);
  const [index, setIndex] = useState(0);
  const pins = data?.pinned ?? [];
  if (!pins.length) return null;
  const current = pins[index % pins.length]!;
  const position = t("chat.pin.position", { n: (index % pins.length) + 1, total: pins.length });

  return (
    <button
      type="button"
      onClick={() => { onJumpTo(current.id); setIndex((i) => (i + 1) % pins.length); }}
      aria-label={t("chat.pin.go_to", { position, text: preview(current, t("chat.poll.label")) })}
      className="absolute inset-x-0 top-0 z-10 flex items-center gap-2.5 border-b bg-background/95 px-4 py-2 text-left backdrop-blur hover:bg-muted/60"
    >
      <span aria-hidden="true" className="flex flex-col gap-0.5">
        {pins.map((p, i) => (
          <span key={p.id} className={cn("w-[3px] rounded-full", pins.length > 1 ? "h-3" : "h-7",
            i === index % pins.length ? "bg-primary" : "bg-border")} />
        ))}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold text-primary">{t("chat.pin.title")} {pins.length > 1 ? position : ""}</span>
        <span className="block truncate text-sm">{preview(current, t("chat.poll.label"))}</span>
      </span>
      <PinIcon className="size-4 text-muted-foreground" aria-hidden="true" />
    </button>
  );
}
