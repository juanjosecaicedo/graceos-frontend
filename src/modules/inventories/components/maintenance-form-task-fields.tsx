"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/context/i18n-context";
import { UserResource } from "@/modules/users/types";
import { ListTodo } from "lucide-react";
import { MaintenanceFormValues } from "../utils/maintenance-form-data";
import { MaintenanceTaskAssigneeSelect } from "./maintenance-task-assignee-select";
import { MaintenanceTaskPrioritySelect } from "./maintenance-task-priority-select";

interface MaintenanceFormTaskFieldsProps {
  form: MaintenanceFormValues;
  users: UserResource[];
  setField: <K extends keyof MaintenanceFormValues>(
    key: K,
    val: MaintenanceFormValues[K],
  ) => void;
}

export function MaintenanceFormTaskFields({
  form,
  users,
  setField,
}: MaintenanceFormTaskFieldsProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-3.5 rounded-lg border p-3.5 bg-muted/20">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ListTodo
            className="size-4 text-blue-600 shrink-0"
            aria-hidden="true"
          />
          <div>
            <Label
              htmlFor="maint-create-task"
              className="text-xs font-semibold cursor-pointer"
            >
              {t("inventories.maintenance_sheet.task.title")}
            </Label>
            <p
              id="maint-create-task-desc"
              className="text-[11px] text-muted-foreground"
            >
              {t("inventories.maintenance_sheet.task.description")}
            </p>
          </div>
        </div>
        <Switch
          id="maint-create-task"
          aria-describedby="maint-create-task-desc"
          checked={form.createTask}
          onCheckedChange={(val) => setField("createTask", val)}
        />
      </div>

      {form.createTask && (
        <div className="pt-2 space-y-3">
          <MaintenanceTaskAssigneeSelect
            value={form.taskAssignedTo}
            onChange={(val) => setField("taskAssignedTo", val)}
            users={users}
          />

          <div className="grid grid-cols-2 gap-3">
            <MaintenanceTaskPrioritySelect
              value={form.taskPriority}
              onChange={(val) => setField("taskPriority", val)}
            />

            <div className="space-y-1.5">
              <Label
                htmlFor="maint-task-due-date"
                className="text-xs font-medium"
              >
                {t("inventories.maintenance_sheet.task.due_date")}
              </Label>
              <Input
                id="maint-task-due-date"
                type="date"
                value={form.taskDueDate}
                onChange={(e) => setField("taskDueDate", e.target.value)}
                className="h-9 text-xs"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

