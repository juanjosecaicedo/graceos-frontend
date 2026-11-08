"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTranslation } from "@/context/i18n-context";
import { MaintenanceFilters } from "../types";
import { Plus, Search } from "lucide-react";
import { MaintenanceTypeFilter } from "./maintenance-type-filter";
import { MaintenanceStatusFilter } from "./maintenance-status-filter";

interface MaintenanceTabFiltersProps {
  filters: MaintenanceFilters;
  onFilterChange: (
    updater: (prev: MaintenanceFilters) => MaintenanceFilters,
  ) => void;
  onNewMaintenanceClick: () => void;
}

export function MaintenanceTabFilters({
  filters,
  onFilterChange,
  onNewMaintenanceClick,
}: MaintenanceTabFiltersProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
      <div className="flex flex-1 items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-[180px] max-w-sm">
          <Search
            className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            value={filters.search || ""}
            onChange={(e) =>
              onFilterChange((prev) => ({ ...prev, search: e.target.value }))
            }
            placeholder={t(
              "inventories.maintenances.filters.search_placeholder",
            )}
            aria-label={t("inventories.maintenances.filters.search_aria")}
            className="h-8 pl-8 text-xs"
          />
        </div>

        <MaintenanceTypeFilter
          value={filters.type || "all"}
          onChange={(type) =>
            onFilterChange((prev) => ({ ...prev, type: type as never }))
          }
        />

        <MaintenanceStatusFilter
          value={filters.status || "all"}
          onChange={(status) =>
            onFilterChange((prev) => ({ ...prev, status: status as never }))
          }
        />
      </div>

      <Button
        variant="default"
        size="sm"
        onClick={onNewMaintenanceClick}
        className="h-8 gap-1.5 text-xs shrink-0"
      >
        <Plus className="size-3.5" aria-hidden="true" />
        {t("inventories.maintenances.register_button")}
      </Button>
    </div>
  );
}
