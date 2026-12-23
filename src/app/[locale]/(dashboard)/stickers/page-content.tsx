"use client";

import { LayoutPage } from "../layoutPage";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import StickerPacksContent from "@/modules/stickers/components/sticker-packs-content";

export default function StickerPacksPageContent() {
  const { t } = useTranslation();
  return (
    <LayoutPage
      title={t("stickers.title")}
      description={t("stickers.description")}
      permission_view={PERMISSIONS.STICKERS.MANAGE}
      breadcrumbs={[{ label: t("stickers.list.breadcrumb"), href: "/stickers" }]}
    >
      <StickerPacksContent />
    </LayoutPage>
  );
}
