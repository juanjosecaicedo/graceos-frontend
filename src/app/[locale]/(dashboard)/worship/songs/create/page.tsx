"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { SongGeneratorCard } from "@/modules/worship/components/songs/generator/song-generator-card";
import { SongForm } from "@/modules/worship/components/songs/song-form";
import { WorshipChurchBar } from "@/modules/worship/components/shared/worship-church-bar";
import { useWorshipChurch } from "@/modules/worship/hooks/useWorshipChurch";
import { useWorshipSongMutations } from "@/modules/worship/hooks/useWorshipSongMutations";
import { WorshipSongResource } from "@/modules/worship/types";
import { analysisToSong } from "@/modules/worship/utils/song-analysis-mapper";
import { LayoutPage } from "../../../layoutPage";

export default function WorshipSongCreatePage() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  // A new push to /create starts an empty form; back/forward still restores the draft.
  const { bfcacheId } = router;
  const { churches, activeChurchId, setActiveChurchId } = useWorshipChurch();
  const { createSong } = useWorshipSongMutations();
  // A song read by the generator: the form opens again filled with it.
  // It belongs to this visit: a new push to /create (another bfcacheId) starts empty again.
  const [generated, setGenerated] = useState<{ song: WorshipSongResource; version: number; bfcacheId: string } | null>(null);
  const imported = generated?.bfcacheId === bfcacheId ? generated : null;

  return (
    <LayoutPage
      permission_view={PERMISSIONS.WORSHIP.MANAGE}
      title={t("worship.songs.create.title")}
      description={t("worship.songs.create.description")}
      backUrl={`/${locale}/worship/songs`}
      docsUrl="/docs/alabanza"
      breadcrumbs={[
        { label: t("worship.title"), href: `/${locale}/worship` },
        { label: t("worship.songs.title"), href: `/${locale}/worship/songs` },
        { label: t("worship.songs.create.title") },
      ]}
    >
      <div className="space-y-5">
        <WorshipChurchBar
          churches={churches}
          activeChurchId={activeChurchId}
          onSelectChurch={setActiveChurchId}
        />
        <SongGeneratorCard
          churchId={activeChurchId}
          onUse={(analysis) => setGenerated((prev) => ({
            song: analysisToSong(analysis, activeChurchId),
            version: (prev?.version ?? 0) + 1,
            bfcacheId,
          }))}
        />
        <SongForm
          key={`${activeChurchId}-${bfcacheId}-${imported?.version ?? 0}`}
          initial={imported?.song}
          prefilled={imported !== null}
          churchId={activeChurchId}
          isSaving={createSong.isPending}
          onCancel={() => router.back()}
          onSubmit={async (payload) => {
            const res = await createSong.mutateAsync({ ...payload, church_id: activeChurchId });
            router.push(`/${locale}/worship/songs/${res.data.id}`);
          }}
        />
      </div>
    </LayoutPage>
  );
}
