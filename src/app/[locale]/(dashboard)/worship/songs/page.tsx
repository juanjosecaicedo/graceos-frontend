"use client";

import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { SongsContent } from "@/modules/worship/components/songs/songs-content";
import { LayoutPage } from "../../layoutPage";

export default function WorshipSongsPage() {
  const { t, locale } = useTranslation();

  return (
    <LayoutPage
      permission_view={[PERMISSIONS.WORSHIP.VIEW, PERMISSIONS.WORSHIP.MANAGE]}
      title={t("worship.songs.title")}
      description={t("worship.songs.description")}
      docsUrl="/docs/alabanza"
      breadcrumbs={[
        { label: t("worship.title"), href: `/${locale}/worship` },
        { label: t("worship.songs.title") },
      ]}
    >
      <Suspense fallback={<Skeleton className="h-96 w-full rounded-xl" />}>
        <SongsContent />
      </Suspense>
    </LayoutPage>
  );
}
