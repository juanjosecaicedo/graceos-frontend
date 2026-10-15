"use client";

import { Badge } from "@/components/ui/badge";
import { VolunteerOpportunityStatus } from "@/modules/volunteer-opportunities/types";
import { cn } from "cn";

const STATUS_CLASS: Record<VolunteerOpportunityStatus, string> = {
  open: "bg-green-100 text-green-800 border-green-200 dark:bg-green-900/30 dark:text-green-400",
  closed:
    "bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-900/30 dark:text-gray-400",
  completed:
    "bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400",
  cancelled:
    "bg-red-100 text-red-800 border-red-200 dark:bg-red-900/30 dark:text-red-400",
};

interface VolunteerOpportunityStatusBadgeProps {
  status: VolunteerOpportunityStatus;
  label?: string;
  className?: string;
}

export function VolunteerOpportunityStatusBadge({
  status,
  label,
  className,
}: VolunteerOpportunityStatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn(STATUS_CLASS[status] ?? "", className)}
    >
      {label ?? status}
    </Badge>
  );
}
