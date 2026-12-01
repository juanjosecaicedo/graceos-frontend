"use client";

import { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

interface TemplateStatCardProps {
  title: string;
  count: number;
  badgeText: string;
  badgeClassName?: string;
  progressValue: number;
  indicatorClassName?: string;
  description: string;
  icon: ReactNode;
  iconContainerClassName?: string;
  hoverBorderClassName?: string;
}

export function TemplateStatCard({
  title,
  count,
  badgeText,
  badgeClassName,
  progressValue,
  indicatorClassName,
  description,
  icon,
  iconContainerClassName = "bg-primary/10 text-primary border-primary/20",
  hoverBorderClassName = "hover:border-primary/30",
}: TemplateStatCardProps) {
  return (
    <Card
      className={`border-border/80 shadow-2xs hover:shadow-xs ${hoverBorderClassName} transition-all duration-200`}
    >
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div
          className={`size-9 rounded-xl border flex items-center justify-center shrink-0 ${iconContainerClassName}`}
        >
          {icon}
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <span className="text-3xl font-extrabold tracking-tight text-foreground">
            {count}
          </span>
          <Badge
            variant="outline"
            className={`text-[11px] font-medium ${badgeClassName}`}
          >
            {badgeText}
          </Badge>
        </div>
        <Progress
          value={progressValue}
          className="h-1.5"
          indicatorClassName={indicatorClassName}
        />
        <p className="text-xs text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  );
}

