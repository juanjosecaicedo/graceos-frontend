"use client";

import { LayoutGrid, List } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";
import type { StorageLayout, StorageSort } from "../../types/view";
import { PathBar } from "./path-bar";
import { StorageSearch } from "./storage-search";

const SORTS: StorageSort[] = ["name", "updated_at", "size"];

export function StorageToolbar() {
  const { t } = useTranslation();
  const { view, nav } = useStorage();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b px-3 py-3">
      <PathBar />
      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
        <StorageSearch />
        <Select value={view.sort} onValueChange={(v) => nav.setSort(v as StorageSort)}>
          <SelectTrigger className="w-40" aria-label={t("storage_manager.sort.label")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORTS.map((sort) => (
              <SelectItem key={sort} value={sort}>
                {t(`storage_manager.sort.${sort}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <ToggleGroup
          type="single"
          variant="outline"
          value={view.layout}
          onValueChange={(v) => v && nav.setLayout(v as StorageLayout)}
          aria-label={t("storage_manager.layout.label")}
        >
          <ToggleGroupItem value="list" aria-label={t("storage_manager.layout.list")}>
            <List className="size-4" />
          </ToggleGroupItem>
          <ToggleGroupItem value="grid" aria-label={t("storage_manager.layout.grid")}>
            <LayoutGrid className="size-4" />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  );
}
