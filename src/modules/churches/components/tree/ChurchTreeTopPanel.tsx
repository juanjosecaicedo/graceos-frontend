"use client";

import Link from "next/link";
import { Panel } from "@xyflow/react";
import { LayoutGrid, List, Maximize2, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PermissionGuard } from "@/components/auth/permission-guard";
import { PERMISSIONS } from "@/lib/permissions";
import { useTranslation } from "@/context/i18n-context";
import type { LayoutDirection } from "./treeLayoutUtils";

interface Props {
  searchQuery: string;
  onSearchQueryChange: (val: string) => void;
  selectedType: string;
  onSelectedTypeChange: (val: string) => void;
  selectedDistrict: string;
  onSelectedDistrictChange: (val: string) => void;
  districts: Array<{ id: number; name: string }>;
  layoutDir: LayoutDirection;
  onLayoutDirChange: (val: LayoutDirection) => void;
  onFitView: () => void;
}

export function ChurchTreeTopPanel({
  searchQuery, onSearchQueryChange, selectedType, onSelectedTypeChange,
  selectedDistrict, onSelectedDistrictChange, districts, layoutDir, onLayoutDirChange, onFitView,
}: Props) {
  const { t } = useTranslation();

  return (
    <Panel position="top-left" className="m-3 flex flex-wrap items-center gap-2 max-w-full">
      <Button variant="outline" size="sm" asChild className="bg-background/90 backdrop-blur shadow-sm">
        <Link href="/churches"><List className="h-4 w-4 mr-1.5" />{t("churches.tree.btn_view_list")}</Link>
      </Button>

      <PermissionGuard permissions={[PERMISSIONS.CHURCHES.CREATE]}>
        <Button size="sm" asChild className="shadow-sm">
          <Link href="/churches/create"><Plus className="h-4 w-4 mr-1.5" />{t("churches.form.btn_new")}</Link>
        </Button>
      </PermissionGuard>

      <div className="relative min-w-[200px] sm:min-w-[260px]">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder={t("churches.tree.search_placeholder")} value={searchQuery} onChange={(e) => onSearchQueryChange(e.target.value)} className="pl-8 h-9 text-xs bg-background/90 backdrop-blur shadow-sm" />
      </div>

      <Select value={selectedType} onValueChange={onSelectedTypeChange}>
        <SelectTrigger className="h-9 w-[140px] text-xs bg-background/90 backdrop-blur shadow-sm"><SelectValue placeholder={t("churches.tree.filter_type")} /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">{t("churches.filters.type_all")}</SelectItem>
          <SelectItem value="church">{t("churches.types.church")}</SelectItem>
          <SelectItem value="child_church">{t("churches.types.child_church")}</SelectItem>
          <SelectItem value="cell">{t("churches.types.cell")}</SelectItem>
          <SelectItem value="preaching_point">{t("churches.types.preaching_point")}</SelectItem>
          <SelectItem value="mission_field">{t("churches.types.mission_field")}</SelectItem>
        </SelectContent>
      </Select>

      {districts.length > 0 && (
        <Select value={selectedDistrict} onValueChange={onSelectedDistrictChange}>
          <SelectTrigger className="h-9 w-[140px] text-xs bg-background/90 backdrop-blur shadow-sm"><SelectValue placeholder={t("churches.tree.filter_district")} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("churches.tree.filter_district")}</SelectItem>
            {districts.map((d) => <SelectItem key={d.id} value={String(d.id)}>{d.name}</SelectItem>)}
          </SelectContent>
        </Select>
      )}

      <Select value={layoutDir} onValueChange={(val) => onLayoutDirChange(val as LayoutDirection)}>
        <SelectTrigger className="h-9 w-[150px] text-xs bg-background/90 backdrop-blur shadow-sm">
          <LayoutGrid className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="LR">{t("churches.tree.layout.lr")}</SelectItem>
          <SelectItem value="TB">{t("churches.tree.layout.tb")}</SelectItem>
          <SelectItem value="API">{t("churches.tree.layout.api")}</SelectItem>
        </SelectContent>
      </Select>

      <Button variant="outline" size="icon-sm" className="h-9 w-9 bg-background/90 backdrop-blur shadow-sm" onClick={onFitView} title={t("churches.tree.fit_view")}>
        <Maximize2 className="h-4 w-4" />
      </Button>
    </Panel>
  );
}
