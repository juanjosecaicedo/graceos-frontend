"use client";

import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { StickerPackCard } from "./sticker-pack-card";
import { useStickerPacks } from "../hooks/useStickerPacks";

export default function StickerPacksContent() {
  const { t, locale } = useTranslation();
  const { data, isLoading, isError } = useStickerPacks({ per_page: 100 });
  const packs = data?.data ?? [];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button asChild>
          <Link href={`/${locale}/stickers/create`}><PlusIcon aria-hidden="true" />{t("stickers.list.create")}</Link>
        </Button>
      </div>
      {isLoading ? (
        <div className="grid gap-3 md:grid-cols-2">{[0, 1].map((i) => <Skeleton key={i} className="h-24 rounded-xl" />)}</div>
      ) : isError ? (
        <p className="py-10 text-center text-sm text-muted-foreground">{t("stickers.list.error")}</p>
      ) : !packs.length ? (
        <div className="rounded-xl border border-dashed p-10 text-center">
          <p className="font-medium">{t("stickers.list.empty_title")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t("stickers.list.empty_description")}</p>
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {packs.map((pack) => <StickerPackCard key={pack.id} pack={pack} />)}
        </div>
      )}
    </div>
  );
}
