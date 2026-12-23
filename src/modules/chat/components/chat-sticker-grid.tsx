"use client";

import { useState } from "react";
import { cn } from "cn";
import { useTranslation } from "@/context/i18n-context";
import type { ChatSticker, ChatStickerPack } from "../types";

interface Props {
  packs: ChatStickerPack[];
  onSelect: (sticker: ChatSticker) => void;
}

export function ChatStickerGrid({ packs, onSelect }: Props) {
  const { t } = useTranslation();
  const [packId, setPackId] = useState(packs[0].id);
  const pack = packs.find((p) => p.id === packId) ?? packs[0];

  return (
    <div className="flex h-96 flex-col">
      <div role="tablist" aria-label={t("chat.sticker.title")} className="flex gap-1.5 overflow-x-auto border-b p-2">
        {packs.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === pack.id}
            onClick={() => setPackId(p.id)}
            className={cn(
              "h-9 shrink-0 rounded-full border px-3.5 text-[13px] font-medium",
              p.id === pack.id ? "border-transparent bg-primary/15 text-primary" : "text-foreground/80 hover:bg-muted",
            )}
          >
            {p.name}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="grid flex-1 grid-cols-4 content-start gap-1 overflow-y-auto p-2">
        {pack.stickers.map((sticker) => (
          <button
            key={sticker.id}
            type="button"
            onClick={() => onSelect(sticker)}
            aria-label={t("chat.sticker.send", { name: sticker.name })}
            title={sticker.name}
            className="grid aspect-square place-items-center rounded-xl p-1.5 hover:bg-muted"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- los stickers vienen del almacenamiento de la API */}
            <img src={sticker.url} alt="" className="size-full object-contain" loading="lazy" />
          </button>
        ))}
      </div>
    </div>
  );
}
