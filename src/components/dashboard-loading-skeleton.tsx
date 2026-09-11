import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

interface DashboardLoadingSkeletonProps {
  showStats?: boolean
  showFilters?: boolean
  rows?: number
}

export function DashboardLoadingSkeleton({
  showStats = true,
  showFilters = true,
  rows = 5,
}: DashboardLoadingSkeletonProps) {
  return (
    <div className="flex flex-1 flex-col gap-6 animate-in fade-in-50 duration-200">
      {/* Header Skeleton */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-2">
          <Skeleton className="h-8 w-48 max-w-[60vw]" />
          <Skeleton className="h-4 w-72 max-w-[80vw]" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-9 w-28" />
        </div>
      </div>

      {/* Stats Cards Skeleton */}
      {showStats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="border-border/60 shadow-xs">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="size-4 rounded-md" />
              </CardHeader>
              <CardContent className="flex flex-col gap-1.5">
                <Skeleton className="h-7 w-20" />
                <Skeleton className="h-3.5 w-32" />
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Content / Table Card Skeleton */}
      <Card className="border-border/60 shadow-xs">
        <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-4">
          <div className="flex flex-col gap-1.5">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-3.5 w-56" />
          </div>
          {showFilters && (
            <div className="flex flex-wrap items-center gap-2">
              <Skeleton className="h-9 w-44 sm:w-56" />
              <Skeleton className="h-9 w-28" />
              <Skeleton className="h-9 w-24" />
            </div>
          )}
        </CardHeader>
        <CardContent className="flex flex-col gap-3 pt-0">
          {/* Table Header Placeholder */}
          <div className="hidden sm:flex items-center justify-between border-b pb-2 pt-1">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-20" />
            <Skeleton className="h-4 w-12" />
          </div>

          {/* Table Rows Placeholder */}
          <div className="flex flex-col gap-3">
            {Array.from({ length: rows }).map((_, i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-4 rounded-lg border border-border/40 p-3 sm:border-0 sm:p-2 sm:border-b sm:border-border/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Skeleton className="size-9 shrink-0 rounded-full" />
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <Skeleton className="h-4 w-32 sm:w-44" />
                    <Skeleton className="h-3 w-24 sm:w-32" />
                  </div>
                </div>
                <div className="hidden sm:flex items-center gap-6">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                  <Skeleton className="h-4 w-20" />
                </div>
                <div className="flex items-center gap-2">
                  <Skeleton className="size-8 rounded-md" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default DashboardLoadingSkeleton
