"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { WorshipSongFacets, WorshipSongFolderResource } from "../../types";
import { SongFacetSelect } from "./list/song-facet-select";

export type SongFilterName = "key" | "theme" | "artist" | "folder_id" | "source_church_id" | "tempo_min" | "tempo_max";

interface Props {
  facets?: WorshipSongFacets;
  folders: WorshipSongFolderResource[];
  isShared: boolean;
  values: Record<SongFilterName, string>;
  onChange: (name: SongFilterName, value: string) => void;
  onReset: () => void;
}

const asOptions = (items: string[] = []) => items.map((v) => ({ value: v, label: v }));

export function SongsFilterBar({ facets, folders, isShared, values, onChange, onReset }: Props) {
  const { t } = useTranslation();
  const hasAny = (Object.keys(values) as SongFilterName[])
    .filter((name) => isShared || name !== "source_church_id")
    .filter((name) => !isShared || name !== "folder_id")
    .some((name) => values[name] && values[name] !== "all");

  return (
    <div className="flex flex-wrap items-center gap-2">
      {!isShared && folders.length > 0 && (
        <SongFacetSelect
          value={values.folder_id}
          allLabel={t("worship.songs.filters.all_folders")}
          options={folders.map((f) => ({ value: String(f.id), label: f.attributes.name }))}
          onChange={(v) => onChange("folder_id", v)}
        />
      )}
      <SongFacetSelect value={values.key} allLabel={t("worship.songs.filters.all_keys")} options={asOptions(facets?.keys)} onChange={(v) => onChange("key", v)} className="w-[140px]" />
      <SongFacetSelect value={values.theme} allLabel={t("worship.songs.filters.all_themes")} options={asOptions(facets?.themes)} onChange={(v) => onChange("theme", v)} />
      <SongFacetSelect value={values.artist} allLabel={t("worship.songs.filters.all_artists")} options={asOptions(facets?.artists)} onChange={(v) => onChange("artist", v)} className="w-[180px]" />
      {isShared && (
        <SongFacetSelect
          value={values.source_church_id}
          allLabel={t("worship.songs.filters.all_churches")}
          options={(facets?.churches ?? []).map((c) => ({ value: String(c.id), label: c.name }))}
          onChange={(v) => onChange("source_church_id", v)}
          className="w-[190px]"
        />
      )}
      {(["tempo_min", "tempo_max"] as const).map((name) => (
        <Input
          key={name}
          type="number"
          min={1}
          max={500}
          placeholder={t(`worship.songs.filters.${name}`)}
          aria-label={t(`worship.songs.filters.${name}`)}
          value={values[name]}
          onChange={(e) => onChange(name, e.target.value)}
          className="w-[110px]"
        />
      ))}
      {hasAny && <Button variant="ghost" size="sm" onClick={onReset}>{t("worship.common.clear_filters")}</Button>}
    </div>
  );
}
