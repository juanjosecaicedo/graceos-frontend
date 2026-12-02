"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/data-table";
import { usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { PERMISSIONS } from "@/lib/permissions";
import { useWorshipChurch } from "../../hooks/useWorshipChurch";
import { useWorshipSongFacets, useWorshipSongFolders, useWorshipSongs } from "../../hooks/useWorshipSongs";
import { useWorshipSongMutations } from "../../hooks/useWorshipSongMutations";
import { WorshipChurchBar } from "../shared/worship-church-bar";
import { WorshipNavTabs } from "../shared/worship-nav-tabs";
import { SongsToolbar } from "./list/songs-toolbar";
import { useSongsListFilters } from "./list/use-songs-list-filters";
import { getSongColumns } from "./song-columns";
import { SongFilterName, SongsFilterBar } from "./songs-filter-bar";

export function SongsContent() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const canManage = hasPermission(PERMISSIONS.WORSHIP.MANAGE);
  const { churches, activeChurchId, setActiveChurchId } = useWorshipChurch();
  const { urlState, scope, isShared, filters } = useSongsListFilters(activeChurchId);

  const { data, isLoading, refetch } = useWorshipSongs(filters);
  const { data: facetsData } = useWorshipSongFacets(activeChurchId, scope);
  const { data: foldersData } = useWorshipSongFolders(activeChurchId);
  const { deleteSong, copySong } = useWorshipSongMutations();
  const reset = () => urlState.resetFilters({ scope });

  const columns = useMemo(
    () => getSongColumns({ t, locale, isShared, canManage, onCopy: (s) => copySong.mutate({ id: s.id, church_id: activeChurchId }), isCopying: copySong.isPending }),
    [t, locale, isShared, canManage, copySong, activeChurchId],
  );

  const handleSelectChurch = (id: number) => {
    setActiveChurchId(id);
    reset();
  };

  return (
    <div className="flex flex-col gap-5">
      <WorshipNavTabs active="songs" />
      <WorshipChurchBar churches={churches} activeChurchId={activeChurchId} onSelectChurch={handleSelectChurch} />
      <Tabs value={scope} onValueChange={(v) => urlState.resetFilters({ scope: v })}>
        <TabsList>
          <TabsTrigger value="own">{t("worship.songs.tabs.own")}</TabsTrigger>
          <TabsTrigger value="shared">{t("worship.songs.tabs.shared")}</TabsTrigger>
        </TabsList>
      </Tabs>
      {isShared && <p className="text-sm text-muted-foreground">{t("worship.songs.shared_help")}</p>}
      <SongsFilterBar
        facets={facetsData?.data}
        folders={foldersData?.data ?? []}
        isShared={isShared}
        values={urlState.filters as Record<SongFilterName, string>}
        onChange={(k, v) => urlState.setFilter(k, v)}
        onReset={reset}
      />
      <DataTable
        columns={columns} data={data?.data ?? []} loading={isLoading || deleteSong.isPending}
        searchKey="title" searchPlaceholder={t("worship.songs.filters.search")}
        searchValue={urlState.search} onSearchChange={urlState.setSearch}
        onEdit={!isShared && canManage ? (s) => router.push(`/${locale}/worship/songs/${s.id}/edit`) : undefined}
        onDelete={!isShared && canManage ? (id) => deleteSong.mutate(id) : undefined}
        onRefresh={() => refetch()} onResetFilters={reset}
        pagination={{ page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total ?? 0, onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize }}
        toolbar={!isShared ? <SongsToolbar churchId={activeChurchId} /> : undefined}
        enableSelection={false} showConfirmOnDelete emptyMessage={t("worship.songs.empty")}
      />
    </div>
  );
}
