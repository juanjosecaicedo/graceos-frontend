import type { Dispatch, SetStateAction } from "react";
import type { DataTableFilter } from "@/components/data-table";
import type { Filters } from "@/modules/churches/types";
import type { TFunction } from "@/context/i18n-context";

export function useChurchesTableFilters(
  filtersData: Filters,
  setFiltersData: Dispatch<SetStateAction<Filters>>,
  t: TFunction
): DataTableFilter[] {
  return [
    {
      key: "status",
      label: t("churches.filters.status"),
      value: (filtersData.status as string) ?? "all",
      onChange: (value) => setFiltersData((prev) => ({ ...prev, status: value === "all" ? undefined : value, page: 1 })),
      options: [
        { label: t("churches.filters.status_all"), value: "all" },
        { label: t("churches.statuses.active"), value: "active" },
        { label: t("churches.statuses.development"), value: "development" },
        { label: t("churches.statuses.inactive"), value: "inactive" },
        { label: t("churches.statuses.closed"), value: "closed" },
      ],
    },
    {
      key: "type",
      label: t("churches.filters.type"),
      value: (filtersData.type as string) ?? "all",
      onChange: (value) => setFiltersData((prev) => ({ ...prev, type: value === "all" ? undefined : value, page: 1 })),
      options: [
        { label: t("churches.filters.type_all"), value: "all" },
        { label: t("churches.types.church"), value: "church" },
        { label: t("churches.types.child_church"), value: "child_church" },
        { label: t("churches.types.cell"), value: "cell" },
        { label: t("churches.types.preaching_point"), value: "preaching_point" },
        { label: t("churches.types.mission_field"), value: "mission_field" },
      ],
    },
  ];
}
