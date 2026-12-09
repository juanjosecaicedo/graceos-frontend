"use client";

import type { LucideIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "cn";

interface Props {
  icon: LucideIcon;
  title: string;
  value?: number;
  description?: string;
  loading?: boolean;
  tone?: "default" | "warning";
  action?: { label: string; onClick: () => void };
}

export function TeamStatCard({ icon: Icon, title, value, description, loading, tone = "default", action }: Props) {
  const warning = tone === "warning" && !!value;

  return (
    <Card className={cn("shadow-2xs", warning && "border-amber-300 bg-amber-50 dark:border-amber-500/40 dark:bg-amber-500/10")}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className={cn("text-sm font-medium text-muted-foreground", warning && "text-amber-800 dark:text-amber-300")}>
          {title}
        </CardTitle>
        <div className={cn(
          "size-9 rounded-xl border flex items-center justify-center shrink-0 text-primary bg-primary/10 border-primary/20",
          warning && "text-amber-700 bg-amber-500/10 border-amber-500/30 dark:text-amber-300",
        )}>
          <Icon className="size-4" />
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        {loading ? <Skeleton className="h-9 w-16" /> : (
          <span className="text-3xl font-extrabold tracking-tight">{value ?? 0}</span>
        )}
        {action ? (
          <Button variant="link" className="h-auto p-0 justify-start text-amber-800 dark:text-amber-300" onClick={action.onClick}>
            {action.label}
          </Button>
        ) : (
          <p className="text-xs text-muted-foreground">{description}</p>
        )}
      </CardContent>
    </Card>
  );
}
