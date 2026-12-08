"use client";

import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/context/i18n-context";
import { useStorage } from "../../context/storage-context";

/** Loads the next page when it scrolls into view; the button is the keyboard and fallback path. */
export function LoadMore() {
  const { t } = useTranslation();
  const { data } = useStorage();
  const ref = useRef<HTMLDivElement>(null);
  const { hasMore, isFetchingMore, loadMore } = data;

  useEffect(() => {
    const node = ref.current;
    if (!node || !hasMore) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && !isFetchingMore) loadMore();
    }, { rootMargin: "200px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, isFetchingMore, loadMore]);

  if (!hasMore) return null;

  return (
    <div ref={ref} className="flex justify-center p-4">
      <Button variant="ghost" size="sm" onClick={loadMore} disabled={isFetchingMore}>
        {isFetchingMore && <Loader2 className="animate-spin" />}
        {t(isFetchingMore ? "storage_manager.loading_more" : "storage_manager.load_more")}
      </Button>
    </div>
  );
}
