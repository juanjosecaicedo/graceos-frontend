"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DataTable } from "@/components/data-table";
import { PermissionGuard, usePermissions } from "@/components/auth/permission-guard";
import { useTranslation } from "@/context/i18n-context";
import { useTableUrlState } from "@/hooks/use-table-url-state";
import { PERMISSIONS } from "@/lib/permissions";
import { useWorshipChurch } from "../../hooks/useWorshipChurch";
import { useWorshipSongFacets, useWorshipSongs } from "../../hooks/useWorshipSongs";
import { useWorshipSongMutations } from "../../hooks/useWorshipSongMutations";
import { WorshipChurchBar } from "../shared/worship-church-bar";
import { WorshipNavTabs } from "../shared/worship-nav-tabs";
import { getSongColumns } from "./song-columns";
import { SongsFilterBar } from "./songs-filter-bar";

const SONGS_SCHEMA = {
  scope: { type: "string", defaultValue: "own", allowedValues: ["own", "shared"] },
  key: { type: "string", defaultValue: "all" },
  theme: { type: "string", defaultValue: "all" },
  source_church_id: { type: "string", defaultValue: "all" },
  tempo_min: { type: "string", defaultValue: "" },
  tempo_max: { type: "string", defaultValue: "" },
} as const;

export function SongsContent() {
  const { t, locale } = useTranslation();
  const router = useRouter();
  const { hasPermission } = usePermissions();
  const canManage = hasPermission(PERMISSIONS.WORSHIP.MANAGE);
  const { churches, activeChurchId, setActiveChurchId } = useWorshipChurch();
  const urlState = useTableUrlState({ schema: SONGS_SCHEMA, defaultPage: 1, defaultPageSize: 10 });
  const scope = (urlState.filters.scope === "shared" ? "shared" : "own") as "own" | "shared";
  const isShared = scope === "shared";

  const filters = useMemo(() => ({
    church_id: activeChurchId,
    scope,
    search: urlState.search || undefined,
    key: urlState.filters.key !== "all" ? urlState.filters.key : undefined,
    theme: urlState.filters.theme !== "all" ? urlState.filters.theme : undefined,
    source_church_id: isShared && urlState.filters.source_church_id !== "all" ? Number(urlState.filters.source_church_id) : undefined,
    tempo_min: urlState.filters.tempo_min ? Number(urlState.filters.tempo_min) : undefined,
    tempo_max: urlState.filters.tempo_max ? Number(urlState.filters.tempo_max) : undefined,
    page: urlState.page,
    per_page: urlState.perPage,
  }), [activeChurchId, scope, isShared, urlState.search, urlState.filters, urlState.page, urlState.perPage]);

  const { data, isLoading, refetch } = useWorshipSongs(filters);
  const { data: facetsData } = useWorshipSongFacets(activeChurchId, scope);
  const { deleteSong, copySong } = useWorshipSongMutations();

  const columns = useMemo(
    () => getSongColumns({ t, locale, isShared, canManage, onCopy: (s) => copySong.mutate({ id: s.id, church_id: activeChurchId }), isCopying: copySong.isPending }),
    [t, locale, isShared, canManage, copySong, activeChurchId],
  );

  const handleSelectChurch = (id: number) => {
    setActiveChurchId(id);
    urlState.resetFilters({ scope });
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
      <SongsFilterBar facets={facetsData?.data} isShared={isShared} values={urlState.filters} onChange={(k, v) => urlState.setFilter(k, v)} onReset={() => urlState.resetFilters({ scope })} />
      <DataTable
        columns={columns} data={data?.data ?? []} loading={isLoading || deleteSong.isPending}
        searchKey="title" searchPlaceholder={t("worship.songs.filters.search")}
        searchValue={urlState.search} onSearchChange={urlState.setSearch}
        onEdit={!isShared && canManage ? (s) => router.push(`/${locale}/worship/songs/${s.id}/edit`) : undefined}
        onDelete={!isShared && canManage ? (id) => deleteSong.mutate(id) : undefined}
        onRefresh={() => refetch()} onResetFilters={() => urlState.resetFilters({ scope })}
        pagination={{ page: urlState.page, pageSize: urlState.perPage, total: data?.meta?.total ?? 0, onPageChange: urlState.setPage, onPageSizeChange: urlState.setPageSize }}
        toolbar={!isShared ? (
          <PermissionGuard permissions={[PERMISSIONS.WORSHIP.MANAGE]}>
            <Button asChild><Link href={`/${locale}/worship/songs/create`}><Plus className="mr-1.5 size-4" />{t("worship.songs.actions.new")}</Link></Button>
          </PermissionGuard>
        ) : undefined}
        enableSelection={false} showConfirmOnDelete emptyMessage={t("worship.songs.empty")}
      />
    </div>
  );
}
