"use client";

import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface Props {
  title: string;
  icon: ReactNode;
  value: number | string;
  badgeText: string;
  progressValue: number;
  description: string;
  indicatorClassName?: string;
}

export function UserStatCard({
  title,
  icon,
  value,
  badgeText,
  progressValue,
  description,
  indicatorClassName,
}: Props) {
  return (
    <Card className="border-border/80 shadow-2xs hover:shadow-xs hover:border-primary/30 transition-all duration-200">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className="size-9 rounded-xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center shrink-0">
          {icon}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <span className="text-3xl font-extrabold tracking-tight text-foreground">{value}</span>
          <Badge variant="outline" className="text-[11px] font-medium bg-primary/5 text-primary border-primary/20">
            {badgeText}
          </Badge>
        </div>
        <Progress value={progressValue} className="h-1.5" indicatorClassName={indicatorClassName} />
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

