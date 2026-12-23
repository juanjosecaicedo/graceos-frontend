import type { ReactNode } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"

export interface StatCardsGridProps {
  children?: ReactNode
  isLoading?: boolean
  skeletonCount?: number
  ariaLabel?: string
  className?: string
}

export function StatCardsGrid({
  children,
  isLoading = false,
  skeletonCount = 4,
  ariaLabel,
  className,
}: StatCardsGridProps) {
  return (
    <section aria-label={ariaLabel} aria-busy={isLoading || undefined} className="@container w-full">
      <div
        className={cn(
          "grid grid-cols-1 gap-2.5 @[460px]:grid-cols-2 @[460px]:gap-3 @[860px]:grid-cols-[repeat(auto-fit,minmax(min(100%,200px),1fr))]",
          className
        )}
      >
        {isLoading
          ? Array.from({ length: skeletonCount }, (_, i) => (
              <Skeleton key={i} className="h-[104px] rounded-[14px] sm:h-[118px]" />
            ))
          : children}
      </div>
    </section>
  )
}
