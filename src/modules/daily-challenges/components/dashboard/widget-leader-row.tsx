"use client";

import type { ReactNode } from "react";
import UserAvatar from "@/components/user-avatar";

interface Props {
  rank: number;
  name: string;
  avatar_url?: string | null;
  value: ReactNode;
}

/** One member in the widget's top lists. */
export function WidgetLeaderRow({ rank, name, avatar_url, value }: Props) {
  return (
    <li className="flex items-center gap-2.5 border-b py-2 last:border-b-0">
      <span className="w-4 text-xs tabular-nums text-muted-foreground">{rank}</span>
      <UserAvatar name={name} avatar={avatar_url ?? undefined} className="size-7" />
      <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{name}</span>
      <span className="text-[13px] font-semibold tabular-nums">{value}</span>
    </li>
  );
}
