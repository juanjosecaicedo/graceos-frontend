"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export interface GameKpi {
  label: string;
  value: string | number;
  hint?: string;
}

/** A row of headline numbers above a game table. */
export function GameKpis({ items, isLoading }: { items: GameKpi[]; isLoading?: boolean }) {
  return (
    <dl className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <Card key={item.label} className="py-4">
          <CardContent className="flex flex-col gap-1 px-4">
            <dt className="text-sm text-muted-foreground">{item.label}</dt>
            <dd className="text-2xl font-semibold tabular-nums">
              {isLoading ? <Skeleton className="h-8 w-16" /> : item.value}
            </dd>
            {item.hint && <span className="text-xs text-muted-foreground">{item.hint}</span>}
          </CardContent>
        </Card>
      ))}
    </dl>
  );
}
