"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { LayoutPage } from "../../layoutPage";
import { StickerPackForm } from "@/modules/stickers/components/sticker-pack-form";
import { useStickerPacksMutations } from "@/modules/stickers/hooks/useStickerPacksMutations";

export default function CreateStickerPackPage() {
  const router = useRouter();
  const { locale, t } = useTranslation();
  const { create } = useStickerPacksMutations();

  return (
    <LayoutPage
      title={t("stickers.create.title")}
      description={t("stickers.create.description")}
      permission_view={PERMISSIONS.STICKERS.MANAGE}
      backUrl="/stickers"
      breadcrumbs={[
        { label: t("stickers.list.breadcrumb"), href: "/stickers" },
        { label: t("stickers.create.breadcrumb") },
      ]}
    >
      <Card>
        <CardHeader><CardTitle className="text-lg">{t("stickers.create.card_title")}</CardTitle></CardHeader>
        <CardContent>
          <StickerPackForm
            isPending={create.isPending}
            onCancel={() => router.push(`/${locale}/stickers`)}
            onSubmit={async (data) => {
              const res = await create.mutateAsync(data);
              router.push(`/${locale}/stickers/${res.data.id}/edit`);
            }}
          />
        </CardContent>
      </Card>
    </LayoutPage>
  );
}
