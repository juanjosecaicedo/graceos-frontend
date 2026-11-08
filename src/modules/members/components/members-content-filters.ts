import type { DataTableFilter, SortOption } from "@/components/data-table/types";
import type { TFunction } from "@/context/i18n-context";
import type { Filters } from "@/modules/members/types/members";

export function buildMemberTableFilters(
  filters: Filters,
  setFilters: React.Dispatch<React.SetStateAction<Filters>>,
  t: TFunction,
): DataTableFilter[] {
  return [
    {
      key: "status",
      label: t("members.filters.status"),
      value: filters.status || "all",
      onChange: (value: string) =>
        setFilters((prev) => ({ ...prev, status: value, page: 1 })),
      options: [
        { label: t("members.filters.all_status"), value: "all" },
        { label: t("members.filters.active"), value: "active" },
        { label: t("members.filters.inactive"), value: "inactive" },
        { label: t("members.filters.transferred"), value: "transferred" },
      ],
    },
    {
      key: "spiritual_level",
      label: t("members.filters.spiritual_level"),
      value: filters.spiritual_level || "all",
      onChange: (value: string) =>
        setFilters((prev) => ({ ...prev, spiritual_level: value, page: 1 })),
      options: [
        { label: t("members.filters.all_levels"), value: "all" },
        { label: t("members.filters.new_believer"), value: "new_believer" },
        { label: t("members.filters.growing"), value: "growing" },
        { label: t("members.filters.mature"), value: "mature" },
        { label: t("members.filters.leader"), value: "leader" },
      ],
    },
  ];
}

export function buildMemberSortOptions(t: TFunction): SortOption[] {
  return [
    { value: "first_name", label: t("members.sort.first_name") },
    { value: "last_name", label: t("members.sort.last_name") },
    { value: "created_at", label: t("members.sort.created_at") },
    { value: "updated_at", label: t("members.sort.updated_at") },
  ];
}

