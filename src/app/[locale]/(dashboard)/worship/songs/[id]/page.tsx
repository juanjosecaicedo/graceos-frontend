"use client";

import { useParams } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { SongDetailContent } from "@/modules/worship/components/songs/song-detail-content";
import { LayoutPage } from "../../../layoutPage";

export default function WorshipSongDetailPage() {
  const { t, locale } = useTranslation();
  const params = useParams<{ id: string }>();

  return (
    <LayoutPage
      permission_view={[PERMISSIONS.WORSHIP.VIEW, PERMISSIONS.WORSHIP.MANAGE]}
      title={t("worship.songs.detail.title")}
      description={t("worship.songs.detail.description")}
      backUrl={`/${locale}/worship/songs`}
      docsUrl="/docs/alabanza"
      breadcrumbs={[
        { label: t("worship.title"), href: `/${locale}/worship` },
        { label: t("worship.songs.title"), href: `/${locale}/worship/songs` },
        { label: t("worship.songs.detail.title") },
      ]}
    >
      <SongDetailContent songId={params.id} />
    </LayoutPage>
  );
}
