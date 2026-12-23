"use client";

import { use } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "../../../layoutPage";
import { StickerPackEditor } from "@/modules/stickers/components/sticker-pack-editor";
import { useStickerPack } from "@/modules/stickers/hooks/useStickerPacks";

export default function EditStickerPackPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { t } = useTranslation();
  const { data, isLoading } = useStickerPack(id);
  const pack = data?.data;
  const title = pack?.attributes.name ?? t("stickers.detail.title");

  return (
    <LayoutPage
      title={isLoading ? t("common.loading") : title}
      description={t("stickers.detail.description")}
      permission_view={PERMISSIONS.STICKERS.MANAGE}
      backUrl="/stickers"
      breadcrumbs={[
        { label: t("stickers.list.breadcrumb"), href: "/stickers" },
        { label: isLoading ? "..." : title },
      ]}
    >
      {isLoading ? (
        <Skeleton className="h-72 w-full rounded-lg" />
      ) : !pack ? (
        <p className="text-muted-foreground">{t("stickers.detail.not_found")}</p>
      ) : (
        <StickerPackEditor pack={pack} />
      )}
    </LayoutPage>
  );
}
