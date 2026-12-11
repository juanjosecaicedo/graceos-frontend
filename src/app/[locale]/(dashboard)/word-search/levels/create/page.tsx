import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import PageContent from "./page-content";

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-[640px] w-full rounded-xl" />}>
      <PageContent />
    </Suspense>
  );
}
