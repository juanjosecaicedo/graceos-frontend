"use client";

import type { ReactNode } from "react";
import UserAvatar from "@/components/user-avatar";

interface Props {
  rank: number;
  name: string;
  detail: string;
  value: ReactNode;
}

/** One member in the widget's top lists. */
export function WidgetLeaderRow({ rank, name, detail, value }: Props) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border p-2.5">
      <span className="w-4 text-sm font-bold tabular-nums text-muted-foreground">{rank}</span>
      <UserAvatar name={name} className="size-8 rounded-lg" />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium">{name}</span>
        <span className="text-[11px] text-muted-foreground">{detail}</span>
      </div>
      <span className="text-sm font-bold tabular-nums">{value}</span>
    </div>
  );
}
