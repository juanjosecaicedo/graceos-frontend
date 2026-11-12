import { useQuery } from "@tanstack/react-query";
import type { BibleBookOption } from "../types";

export function useBibleBooks() {
  return useQuery<{ data: BibleBookOption[] }>({
    queryKey: ["daily-verses", "bible-books"],
    queryFn: async () => {
      const res = await fetch("/api/bible-books");
      if (!res.ok) {
        throw new Error("Failed to load Bible books");
      }
      return res.json();
    },
    staleTime: 1000 * 60 * 60 * 24, // 24 hours
  });
}
