"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import UserAvatar from "@/components/user-avatar";
import { useTranslation } from "@/context/i18n-context";
import { UserResource } from "@/modules/users/types";

interface MaintenanceTaskAssigneeSelectProps {
  value: string;
  onChange: (val: string) => void;
  users: UserResource[];
}

export function MaintenanceTaskAssigneeSelect({
  value,
  onChange,
  users,
}: MaintenanceTaskAssigneeSelectProps) {
  const { t } = useTranslation();

  return (
    <div className="space-y-1.5">
      <Label htmlFor="maint-task-assignee" className="text-xs font-medium">
        {t("inventories.maintenance_sheet.task.assignee")}
      </Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger id="maint-task-assignee" className="h-9 text-xs">
          <SelectValue
            placeholder={t(
              "inventories.maintenance_sheet.task.assignee_placeholder",
            )}
          />
        </SelectTrigger>
        <SelectContent>
          {users.map((u) => (
            <SelectItem key={u.id} value={String(u.id)}>
              <div className="flex items-center gap-2">
                <UserAvatar
                  avatar={u.attributes.avatar ?? undefined}
                  name={u.attributes.name}
                  className="size-4"
                />
                <span>{u.attributes.name}</span>
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

