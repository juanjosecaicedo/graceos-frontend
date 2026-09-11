import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Separator } from "@/components/ui/separator"

interface DetailLoadingSkeletonProps {
  hasSidebar?: boolean
  tabsCount?: number
}

export function DetailLoadingSkeleton({
  hasSidebar = true,
  tabsCount = 3,
}: DetailLoadingSkeletonProps) {
  return (
    <div className="flex flex-1 flex-col gap-6 animate-in fade-in-50 duration-200">
      {/* Top Header Placeholder */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="size-9 rounded-md" />
          <div className="flex flex-col gap-2">
            <Skeleton className="h-7 w-56 max-w-[60vw]" />
            <Skeleton className="h-4 w-80 max-w-[80vw]" />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-28" />
        </div>
      </div>

      {/* Main Grid */}
      <div className={`grid grid-cols-1 ${hasSidebar ? "lg:grid-cols-12" : ""} gap-6 items-start`}>
        {/* Left / Identity Card */}
        {hasSidebar && (
          <div className="lg:col-span-4 flex flex-col gap-4">
            <Card className="border-border/60 shadow-xs">
              <CardContent className="pt-6 flex flex-col items-center gap-4">
                <Skeleton className="size-20 rounded-full" />
                <div className="flex flex-col items-center gap-2 w-full">
                  <Skeleton className="h-6 w-3/4" />
                  <div className="flex gap-2">
                    <Skeleton className="h-5 w-16 rounded-full" />
                    <Skeleton className="h-5 w-20 rounded-full" />
                  </div>
                </div>

                <Separator className="my-1" />

                <div className="flex flex-col gap-3.5 w-full">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <Skeleton className="size-8 rounded-lg shrink-0" />
                      <div className="flex flex-col gap-1.5 flex-1">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                    </div>
                  ))}
                </div>

                <Separator className="my-1" />

                <Skeleton className="h-9 w-full rounded-md" />
              </CardContent>
            </Card>
          </div>
        )}

        {/* Right / Main Content */}
        <div className={`${hasSidebar ? "lg:col-span-8" : "w-full"} flex flex-col gap-6`}>
          {/* Tabs bar if applicable */}
          {tabsCount > 0 && (
            <div className="flex gap-2 border-b pb-2">
              {Array.from({ length: tabsCount }).map((_, i) => (
                <Skeleton key={i} className="h-9 w-28 rounded-md" />
              ))}
            </div>
          )}

          {/* Primary Details Card */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="border-b border-border/40 pb-4">
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-9 rounded-lg" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-3.5 w-64" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="p-4 rounded-xl border border-border/50 flex flex-col gap-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-6 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Secondary Details Card */}
          <Card className="border-border/60 shadow-xs">
            <CardHeader className="border-b border-border/40 pb-4">
              <div className="flex items-center gap-2.5">
                <Skeleton className="size-9 rounded-lg" />
                <div className="flex flex-col gap-1.5">
                  <Skeleton className="h-5 w-48" />
                  <Skeleton className="h-3.5 w-72" />
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6 flex flex-col gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border/40">
                  <div className="flex items-center gap-3">
                    <Skeleton className="size-8 rounded-full" />
                    <div className="flex flex-col gap-1.5">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default DetailLoadingSkeleton
