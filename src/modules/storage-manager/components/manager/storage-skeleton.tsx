import { Skeleton } from "@/components/ui/skeleton";

export function StorageSkeleton() {
  return (
    <div className="flex flex-col" aria-hidden>
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3 border-b border-border/60 px-3 py-3">
          <Skeleton className="size-4 rounded" />
          <Skeleton className="size-9 rounded-lg" />
          <Skeleton className="h-4 w-56" />
          <Skeleton className="ml-auto hidden h-4 w-24 md:block" />
          <Skeleton className="hidden h-4 w-16 md:block" />
        </div>
      ))}
    </div>
  );
}
