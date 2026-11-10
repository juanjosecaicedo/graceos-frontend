"use client";

import type { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface EventStatCardProps {
  title: string;
  value: number;
  badgeText: string;
  description: string;
  icon: ReactNode;
  hoverBorderClass: string;
  iconBoxClass: string;
  badgeClass: string;
}

export function EventStatCard({
  title,
  value,
  badgeText,
  description,
  icon,
  hoverBorderClass,
  iconBoxClass,
  badgeClass,
}: EventStatCardProps) {
  return (
    <Card className={`border-border/80 shadow-2xs hover:shadow-xs ${hoverBorderClass} transition-all duration-200`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <div className={`size-9 rounded-xl border flex items-center justify-center shrink-0 ${iconBoxClass}`}>
          {icon}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <span className="text-3xl font-extrabold tracking-tight text-foreground">{value}</span>
          <Badge variant="outline" className={`text-[11px] font-medium ${badgeClass}`}>
            {badgeText}
          </Badge>
        </div>
        <Progress value={100} className="h-1.5" />
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}
