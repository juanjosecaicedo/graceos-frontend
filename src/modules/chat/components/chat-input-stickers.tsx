"use client";

import { useState } from "react";
import { StickerIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useTranslation } from "@/context/i18n-context";
import { ChatStickerGrid } from "./chat-sticker-grid";
import { useChatStickers } from "../hooks/useChatStickers";
import type { ChatSticker } from "../types";

interface Props {
  onSelect: (sticker: ChatSticker) => void;
  disabled?: boolean;
}

/** Los stickers de la iglesia, por paquete; uno se envía con un clic. */
export function ChatInputStickers({ onSelect, disabled }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { data: packs, isLoading, isError } = useChatStickers(open);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          className="size-11 shrink-0 rounded-xl text-muted-foreground hover:text-foreground"
          title={t("chat.sticker.tooltip")}
          aria-label={t("chat.sticker.tooltip")}
        >
          <StickerIcon className="size-5" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" side="top" className="w-[min(380px,calc(100vw-24px))] p-0 shadow-xl">
        {isLoading ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">{t("chat.sticker.loading")}</p>
        ) : isError ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">{t("chat.sticker.error")}</p>
        ) : !packs?.length ? (
          <p className="px-4 py-10 text-center text-sm text-muted-foreground">{t("chat.sticker.empty")}</p>
        ) : (
          <ChatStickerGrid
            packs={packs}
            onSelect={(sticker) => { setOpen(false); onSelect(sticker); }}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}
