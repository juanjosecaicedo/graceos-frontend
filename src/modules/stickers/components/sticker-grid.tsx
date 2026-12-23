"use client";

import { Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import type { StickerItem } from "../types";

interface Props {
  stickers: StickerItem[];
  removingId?: number | null;
  onRemove: (sticker: StickerItem) => void;
}

export function StickerGrid({ stickers, removingId, onRemove }: Props) {
  const { t } = useTranslation();

  if (!stickers.length) {
    return <p className="py-8 text-center text-sm text-muted-foreground">{t("stickers.detail.empty")}</p>;
  }

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
      {stickers.map((sticker) => (
        <li key={sticker.id} className="group relative flex flex-col items-center gap-2 rounded-xl border p-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- los stickers vienen del almacenamiento de la API */}
          <img src={sticker.url} alt={sticker.name} className="size-24 object-contain" loading="lazy" />
          <span className="w-full truncate text-center text-sm">{sticker.name}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={removingId === sticker.id}
            onClick={() => onRemove(sticker)}
            aria-label={t("stickers.detail.remove", { name: sticker.name })}
            className="absolute top-1 right-1 size-9 text-muted-foreground hover:text-destructive"
          >
            <Trash2Icon className="size-4" aria-hidden="true" />
          </Button>
        </li>
      ))}
    </ul>
  );
}
