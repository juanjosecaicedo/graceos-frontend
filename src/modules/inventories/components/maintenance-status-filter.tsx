"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";

interface MaintenanceStatusFilterProps {
  value: string;
  onChange: (val: string) => void;
}

export function MaintenanceStatusFilter({
  value,
  onChange,
}: MaintenanceStatusFilterProps) {
  const { t } = useTranslation();

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        className="h-8 w-36 text-xs"
        aria-label={t("inventories.maintenances.filters.status_aria")}
      >
        <SelectValue
          placeholder={t("inventories.maintenances.filters.status_placeholder")}
        />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">
          {t("inventories.maintenances.filters.all_statuses")}
        </SelectItem>
        <SelectItem value="completed">
          {t("inventories.maintenances.statuses.completed")}
        </SelectItem>
        <SelectItem value="in_progress">
          {t("inventories.maintenances.statuses.in_progress")}
        </SelectItem>
        <SelectItem value="scheduled">
          {t("inventories.maintenances.statuses.scheduled")}
        </SelectItem>
        <SelectItem value="cancelled">
          {t("inventories.maintenances.statuses.cancelled")}
        </SelectItem>
      </SelectContent>
    </Select>
  );
}

