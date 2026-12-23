"use client";

import Link from "next/link";
import { StickerIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/context/i18n-context";
import type { StickerPackResource } from "../types";

export function StickerPackCard({ pack }: { pack: StickerPackResource }) {
  const { t, locale } = useTranslation();
  const a = pack.attributes;

  return (
    <Link
      href={`/${locale}/stickers/${pack.id}/edit`}
      className="flex items-center gap-4 rounded-xl border p-4 transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-primary"
    >
      <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-muted">
        {a.cover_url ? (
          // eslint-disable-next-line @next/next/no-img-element -- los stickers vienen del almacenamiento de la API
          <img src={a.cover_url} alt="" className="size-14 object-contain" />
        ) : <StickerIcon className="size-7 text-muted-foreground" aria-hidden="true" />}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{a.name}</span>
        <span className="block text-sm text-muted-foreground">
          {t("stickers.list.count", { count: a.stickers_count ?? 0 })}
          {a.church_name ? ` · ${a.church_name}` : ` · ${t("stickers.list.all_churches")}`}
        </span>
      </span>
      <Badge variant={a.is_active ? "default" : "secondary"}>
        {t(a.is_active ? "stickers.list.active" : "stickers.list.inactive")}
      </Badge>
    </Link>
  );
}
