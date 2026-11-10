import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export const MemberStatsSkeleton = () => {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} className="border-border/80 shadow-2xs">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <Skeleton className="h-4 w-28 rounded-md" />
            <Skeleton className="size-9 rounded-xl" />
          </CardHeader>
          <CardContent className="flex flex-col gap-2">
            <Skeleton className="h-8 w-20 rounded-md" />
            <Skeleton className="h-1.5 w-full rounded-full" />
            <Skeleton className="h-3 w-32 rounded-md" />
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

