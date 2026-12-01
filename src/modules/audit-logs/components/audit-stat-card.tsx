"use client";

import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { cn } from "cn";

interface Props {
  title: string;
  icon: ReactNode;
  iconClassName?: string;
  hoverBorderClassName?: string;
  value: ReactNode;
  valueClassName?: string;
  badge: string;
  badgeClassName?: string;
  progressValue: number;
  progressClassName?: string;
  description: string;
  className?: string;
}

export function AuditStatCard({
  title,
  icon,
  iconClassName,
  hoverBorderClassName,
  value,
  valueClassName,
  badge,
  badgeClassName,
  progressValue,
  progressClassName,
  description,
  className,
}: Props) {
  return (
    <Card className={cn("border-border/80 shadow-2xs hover:shadow-xs transition-all duration-200", hoverBorderClassName, className)}>
      <div className="p-4 flex flex-col gap-2">
        <div className="flex flex-row items-center justify-between">
          <span className="text-xs font-medium text-muted-foreground">{title}</span>
          <div className={cn("size-8 rounded-lg border flex items-center justify-center shrink-0", iconClassName)}>
            {icon}
          </div>
        </div>
        <div className="flex items-baseline justify-between">
          <span className={cn("text-2xl font-extrabold tracking-tight text-foreground", valueClassName)}>{value}</span>
          <Badge variant="outline" className={cn("text-[11px] font-medium", badgeClassName)}>
            {badge}
          </Badge>
        </div>
        <Progress value={progressValue} className={cn("h-1.5", progressClassName)} />
        <p className="text-[11px] text-muted-foreground">{description}</p>
      </div>
    </Card>
  );
}

