"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";
import { WorshipSongFacets } from "../../types";

interface Props {
  facets?: WorshipSongFacets;
  isShared: boolean;
  values: { key: string; theme: string; source_church_id: string; tempo_min: string; tempo_max: string };
  onChange: (name: "key" | "theme" | "source_church_id" | "tempo_min" | "tempo_max", value: string) => void;
  onReset: () => void;
}

export function SongsFilterBar({ facets, isShared, values, onChange, onReset }: Props) {
  const { t } = useTranslation();
  const hasAny = [
    values.key,
    values.theme,
    isShared ? values.source_church_id : "all",
    values.tempo_min,
    values.tempo_max,
  ].some((v) => v && v !== "all");

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={values.key || "all"} onValueChange={(v) => onChange("key", v)}>
        <SelectTrigger className="w-[140px]">
          <SelectValue placeholder={t("worship.songs.filters.all_keys")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("worship.songs.filters.all_keys")}</SelectItem>
          {(facets?.keys ?? []).map((k) => (
            <SelectItem key={k} value={k}>{k}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={values.theme || "all"} onValueChange={(v) => onChange("theme", v)}>
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder={t("worship.songs.filters.all_themes")} />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("worship.songs.filters.all_themes")}</SelectItem>
          {(facets?.themes ?? []).map((th) => (
            <SelectItem key={th} value={th}>{th}</SelectItem>
          ))}
        </SelectContent>
      </Select>
      {isShared && (
        <Select
          value={values.source_church_id || "all"}
          onValueChange={(v) => onChange("source_church_id", v)}
        >
          <SelectTrigger className="w-[190px]">
            <SelectValue placeholder={t("worship.songs.filters.all_churches")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("worship.songs.filters.all_churches")}</SelectItem>
            {(facets?.churches ?? []).map((c) => (
              <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      <Input
        type="number"
        min={1}
        max={500}
        placeholder={t("worship.songs.filters.tempo_min")}
        value={values.tempo_min}
        onChange={(e) => onChange("tempo_min", e.target.value)}
        className="w-[110px]"
      />
      <Input
        type="number"
        min={1}
        max={500}
        placeholder={t("worship.songs.filters.tempo_max")}
        value={values.tempo_max}
        onChange={(e) => onChange("tempo_max", e.target.value)}
        className="w-[110px]"
      />
      {hasAny && (
        <Button variant="ghost" size="sm" onClick={onReset}>
          {t("worship.common.clear_filters")}
        </Button>
      )}
    </div>
  );
}
