"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { FilterButtons } from "@/modules/attendances/components/filter-buttons";
import { STATUSES, type useSermonLibrary } from "../../hooks/useSermonLibrary";
import { SeriesPicker } from "../series-picker";

type Status = (typeof STATUSES)[number];

export function SermonFilters({ url }: { url: ReturnType<typeof useSermonLibrary>["url"] }) {
  const { t } = useTranslation();
  const { search, setSearch, setFilter, filters } = url;
  const [text, setText] = useState(search);
  const [appliedSearch, setAppliedSearch] = useState(search);

  // "Quitar filtros" y el botón Atrás cambian la búsqueda desde fuera.
  if (search !== appliedSearch) {
    setAppliedSearch(search);
    if (search !== text.trim()) setText(search);
  }

  useEffect(() => {
    if (text.trim() === search) return;
    const timer = setTimeout(() => setSearch(text), 300);
    return () => clearTimeout(timer);
  }, [text, search, setSearch]);

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Input
        type="search"
        aria-label={t("sermons.filters.search_label")}
        placeholder={t("sermons.filters.search_placeholder")}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className="h-11 w-full bg-card sm:h-10 sm:w-80"
      />
      <SeriesPicker
        aria-label={t("sermons.filters.series_label")}
        value={filters.series}
        options={[
          { value: "all", label: t("sermons.filters.all_series") },
          { value: "none", label: t("sermons.form.no_series") },
        ]}
        onChange={(series) => setFilter("series", series)}
        className="h-11 w-full sm:h-10 sm:w-52"
      />
      <FilterButtons
        label={t("sermons.filters.status_label")}
        options={STATUSES.map((value) => ({ value, label: t(`sermons.filters.${value}`) }))}
        value={filters.status as Status}
        onChange={(status) => setFilter("status", status)}
      />
    </div>
  );
}
