"use client";

import { Globe } from "lucide-react";
import UserAvatar from "@/components/user-avatar";
import type { UserResource } from "@/modules/users/types";

interface Props {
  user: UserResource;
  systemUserText: string;
}

export function UserIdentityCell({ user, systemUserText }: Props) {
  const { attributes } = user;

  return (
    <div className="flex items-center gap-3 py-1">
      <UserAvatar
        name={attributes.name}
        avatar={attributes.avatar}
        color={attributes.color}
        className="size-9 font-semibold text-xs"
      />
      <div className="flex flex-col gap-0.5">
        <span className="font-semibold text-xs text-foreground truncate max-w-[180px]">
          {attributes.name}
        </span>
        {attributes.is_system && (
          <span className="text-[10px] font-mono text-primary font-medium flex items-center gap-1">
            <Globe className="size-3" />
            {systemUserText}
          </span>
        )}
      </div>
    </div>
  );
}

