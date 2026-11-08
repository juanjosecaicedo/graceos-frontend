"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/context/i18n-context";

interface MaintenanceTaskPrioritySelectProps {
  value: "low" | "medium" | "high" | "urgent";
  onChange: (val: "low" | "medium" | "high" | "urgent") => void;
}

export function MaintenanceTaskPrioritySelect({
  value,
  onChange,
}: MaintenanceTaskPrioritySelectProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-1.5">
      <Label htmlFor="maint-task-priority" className="text-xs font-medium">
        {t("inventories.maintenance_sheet.task.priority")}
      </Label>
      <Select
        value={value}
        onValueChange={(val) =>
          onChange(val as "low" | "medium" | "high" | "urgent")
        }
      >
        <SelectTrigger id="maint-task-priority" className="h-9 text-xs">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="low">
            {t("inventories.tasks.priorities.low")}
          </SelectItem>
          <SelectItem value="medium">
            {t("inventories.tasks.priorities.medium")}
          </SelectItem>
          <SelectItem value="high">
            {t("inventories.tasks.priorities.high")}
          </SelectItem>
          <SelectItem value="urgent">
            {t("inventories.tasks.priorities.urgent")}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
}
