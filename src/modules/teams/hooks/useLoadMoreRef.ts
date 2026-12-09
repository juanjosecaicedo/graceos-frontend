import { useEffect, useRef } from "react"

interface Pager {
  hasNextPage: boolean
  isFetchingNextPage: boolean
  fetchNextPage: () => unknown
}

/** Returns a ref for a sentinel element that loads the next page when it scrolls into view. */
export function useLoadMoreRef<T extends HTMLElement = HTMLDivElement>({ hasNextPage, isFetchingNextPage, fetchNextPage }: Pager) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !hasNextPage) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !isFetchingNextPage) fetchNextPage()
    }, { rootMargin: "120px" })
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasNextPage, isFetchingNextPage, fetchNextPage])

  return ref
}
