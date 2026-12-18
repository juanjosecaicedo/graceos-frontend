import { useMemo } from "react";
import { DataTableFilter } from "@/components/data-table";
import { DAYS_OF_WEEK } from "@/lib/utils";
import { SERVICE_TARGET_AUDIENCES } from "@/modules/services/types";

const DAY_KEYS = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
] as const;

interface UseServiceTableFiltersParams {
  day: string;
  targetAudience: string;
  onChangeDay: (value: string) => void;
  onChangeTargetAudience: (value: string) => void;
  t: (key: string) => string;
}

export function useServiceTableFilters({
  day,
  targetAudience,
  onChangeDay,
  onChangeTargetAudience,
  t,
}: UseServiceTableFiltersParams): DataTableFilter[] {
  return useMemo(
    () => [
      {
        key: "day",
        label: t("services.table.day"),
        onChange: onChangeDay,
        value: day,
        options: [
          { label: t("common.all"), value: "all" },
          ...DAYS_OF_WEEK.map((d) => ({
            label: t(`common.days.${DAY_KEYS[d.value - 1] ?? "monday"}`),
            value: d.value.toString(),
          })),
        ],
      },
      {
        key: "target_audience",
        label: t("services.table.audience"),
        onChange: onChangeTargetAudience,
        value: targetAudience,
        options: [
          { label: t("common.all"), value: "all" },
          ...SERVICE_TARGET_AUDIENCES.map((audience) => ({
            label: t(`services.target_audience.${audience}`),
            value: audience,
          })),
        ],
      },
    ],
    [day, targetAudience, onChangeDay, onChangeTargetAudience, t],
  );
}
