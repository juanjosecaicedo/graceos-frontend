import { Skeleton } from "@/components/ui/skeleton";

export function MemberProfileSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6" aria-busy="true">
      <div className="flex flex-wrap items-center gap-5">
        <Skeleton className="size-19 rounded-full" />
        <div className="flex flex-1 basis-60 flex-col gap-2">
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="h-4 w-48" />
        </div>
        <Skeleton className="h-10 w-72 max-w-full" />
      </div>
      <Skeleton className="h-10 w-80 max-w-full" />
      <div className="grid items-start gap-5 lg:grid-cols-3">
        <div className="flex flex-col gap-5 lg:col-span-2">
          <Skeleton className="h-52 rounded-xl" />
          <Skeleton className="h-28 rounded-xl" />
        </div>
        <Skeleton className="h-56 rounded-xl" />
      </div>
    </div>
  );
}
