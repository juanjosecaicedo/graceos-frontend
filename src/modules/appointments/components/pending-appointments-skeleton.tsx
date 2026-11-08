"use client";

import { AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export function PendingAppointmentsSkeleton() {
  return (
    <div className="rounded-lg border border-amber-300 bg-amber-50 shadow-xs dark:border-amber-800 dark:bg-amber-950/30">
      <div className="flex items-center gap-2 border-b border-amber-200 px-4 py-3 dark:border-amber-800">
        <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
        <Skeleton className="h-5 w-40 bg-amber-200/70 dark:bg-amber-800/50" />
        <Skeleton className="ml-auto h-5 w-20 rounded-full bg-amber-200/70 dark:bg-amber-800/50" />
      </div>
      <ul className="divide-y divide-amber-200 dark:divide-amber-800">
        {Array.from({ length: 3 }).map((_, index) => (
          <li key={index} className="flex items-center gap-3 px-4 py-3">
            <Skeleton className="h-8 w-8 shrink-0 rounded-full bg-amber-200/70 dark:bg-amber-800/50" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-32 bg-amber-200/70 dark:bg-amber-800/50" />
              <Skeleton className="h-3 w-24 bg-amber-200/70 dark:bg-amber-800/50" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

