"use client";

import { Switch } from "@/components/ui/switch";
import type { UserResource } from "@/modules/users/types";

interface Props {
  user: UserResource;
  onActiveChange: (user: UserResource, checked: boolean) => void;
  activeText: string;
  inactiveText: string;
}

export function UserActiveCell({
  user,
  onActiveChange,
  activeText,
  inactiveText,
}: Props) {
  const { is_active } = user.attributes;

  return (
    <div className="flex items-center gap-2">
      <Switch
        key={`${user.id}-${String(is_active)}`}
        checked={is_active}
        onCheckedChange={(checked) => onActiveChange(user, checked)}
      />
      <span className="inline-flex items-center gap-1.5 text-xs font-medium">
        <span
          className={`size-1.5 rounded-full ${is_active ? "bg-emerald-500" : "bg-muted-foreground/40"}`}
        />
        {is_active ? activeText : inactiveText}
      </span>
    </div>
  );
}

