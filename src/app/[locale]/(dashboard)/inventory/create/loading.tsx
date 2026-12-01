import { Skeleton } from "@/components/ui/skeleton";

export default function CreateInventoryLoading() {
  return (
    <div className="space-y-6" aria-busy="true">
      <Skeleton className="h-10 w-48" />
      <Skeleton className="h-[400px] w-full rounded-xl" />
    </div>
  );
}
