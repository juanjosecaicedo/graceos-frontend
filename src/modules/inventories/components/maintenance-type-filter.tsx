"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";

interface MaintenanceTypeFilterProps {
  value: string;
  onChange: (val: string) => void;
}

export function MaintenanceTypeFilter({
  value,
  onChange,
}: MaintenanceTypeFilterProps) {
  const { t } = useTranslation();

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger
        className="h-8 w-36 text-xs"
        aria-label={t("inventories.maintenances.filters.type_aria")}
      >
        <SelectValue
          placeholder={t("inventories.maintenances.filters.type_placeholder")}
        />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">
          {t("inventories.maintenances.filters.all_types")}
        </SelectItem>
        <SelectItem value="preventive">
          {t("inventories.maintenances.types.preventive")}
        </SelectItem>
        <SelectItem value="corrective">
          {t("inventories.maintenances.types.corrective")}
        </SelectItem>
        <SelectItem value="inspection">
          {t("inventories.maintenances.types.inspection")}
        </SelectItem>
        <SelectItem value="emergency">
          {t("inventories.maintenances.types.emergency")}
        </SelectItem>
      </SelectContent>
    </Select>
  );
}

