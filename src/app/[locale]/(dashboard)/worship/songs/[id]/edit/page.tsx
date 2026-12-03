"use client";

import { useParams, useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { SongForm } from "@/modules/worship/components/songs/song-form";
import { useWorshipSong } from "@/modules/worship/hooks/useWorshipSongs";
import { useWorshipSongMutations } from "@/modules/worship/hooks/useWorshipSongMutations";
import { LayoutPage } from "../../../../layoutPage";

export default function WorshipSongEditPage() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const { data, isLoading } = useWorshipSong(params.id);
  const { updateSong } = useWorshipSongMutations(params.id);

  return (
    <LayoutPage
      permission_view={PERMISSIONS.WORSHIP.MANAGE}
      title={t("worship.songs.edit.title")}
      description={t("worship.songs.edit.description")}
      backUrl={`/${locale}/worship/songs/${params.id}`}
      docsUrl="/docs/alabanza"
      breadcrumbs={[
        { label: t("worship.title"), href: `/${locale}/worship` },
        { label: t("worship.songs.title"), href: `/${locale}/worship/songs` },
        { label: t("worship.songs.edit.title") },
      ]}
    >
      {isLoading || !data?.data ? (
        <Skeleton className="h-96 w-full rounded-xl" />
      ) : (
        <SongForm
          key={`${data.data.id}-${router.bfcacheId}`}
          initial={data.data}
          churchId={data.data.attributes.church_id}
          isSaving={updateSong.isPending}
          onCancel={() => router.back()}
          onSubmit={async (payload) => {
            await updateSong.mutateAsync({ id: params.id, payload });
            router.push(`/${locale}/worship/songs/${params.id}`);
          }}
        />
      )}
    </LayoutPage>
  );
}
