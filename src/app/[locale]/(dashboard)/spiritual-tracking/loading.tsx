import { Skeleton } from "@/components/ui/skeleton";

export default function SpiritualTrackingLoading() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <Skeleton className="h-44 w-full rounded-xl" />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <Skeleton className="h-[32rem] w-full rounded-xl" />
        <Skeleton className="hidden h-[32rem] w-full rounded-xl xl:block" />
      </div>
    </div>
  );
}
