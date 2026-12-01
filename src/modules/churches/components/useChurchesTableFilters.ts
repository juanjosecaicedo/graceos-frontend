import type { DataTableFilter } from "@/components/data-table";
import type { TFunction } from "@/context/i18n-context";

export function useChurchesTableFilters(
  status: string,
  type: string,
  onStatusChange: (value: string) => void,
  onTypeChange: (value: string) => void,
  t: TFunction
): DataTableFilter[] {
  return [
    {
      key: "status",
      label: t("churches.filters.status"),
      value: status,
      onChange: onStatusChange,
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
      value: type,
      onChange: onTypeChange,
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
