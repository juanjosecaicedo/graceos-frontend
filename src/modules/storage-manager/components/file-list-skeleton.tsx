"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function FileListSkeleton() {
  return (
    <div className="border rounded-xl bg-card overflow-hidden shadow-xs p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between border-b pb-3">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-4 w-24" />
      </div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center justify-between py-2">
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-lg" />
            <Skeleton className="h-4 w-44" />
          </div>
          <Skeleton className="h-4 w-24 hidden sm:block" />
          <Skeleton className="h-4 w-16 hidden md:block" />
          <Skeleton className="size-8 rounded-full" />
        </div>
      ))}
    </div>
  );
}

