"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useInfiniteMembers } from "@/modules/members/hooks/useMembersQueries";
import { useMemberMap } from "./use-member-map";
import type { MemberMultiSelectItem } from "./types";

interface UseMemberMultiSelectOptions {
  open: boolean;
  selectedIds: number[];
  initialMembers: MemberMultiSelectItem[];
  filterPastor?: boolean;
  filterChurchId?: string | number;
}

export function useMemberMultiSelect({
  open,
  selectedIds,
  initialMembers,
  filterPastor,
  filterChurchId,
}: UseMemberMultiSelectOptions) {
  const [searchValue, setSearchValue] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [cachedSelections, setCachedSelections] = useState<
    Record<number, MemberMultiSelectItem>
  >({});
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchValue), 300);
    return () => clearTimeout(timer);
  }, [searchValue]);

  const activeQuery = useInfiniteMembers(
    {
      search: debouncedSearch || undefined,
      perPage: 15,
      is_visitor: false,
      status: "active",
      ...(filterPastor ? { is_pastor: true } : {}),
      ...(filterChurchId ? { church_id: Number(filterChurchId) } : {}),
    },
    { enabled: open },
  );

  const members = useMemo(
    () => activeQuery.data?.pages.flatMap((page) => page.data) ?? [],
    [activeQuery.data],
  );

  const memberMap = useMemberMap({
    selectedIds,
    initialMembers,
    members,
    cachedSelections,
  });

  useEffect(() => {
    const el = bottomRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (
          entry.isIntersecting &&
          activeQuery.hasNextPage &&
          !activeQuery.isFetchingNextPage
        ) {
          activeQuery.fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeQuery]);

  const rememberMember = (item: MemberMultiSelectItem) => {
    setCachedSelections((prev) => ({ ...prev, [item.id]: item }));
  };

  return {
    searchValue,
    setSearchValue,
    members,
    memberMap,
    bottomRef,
    isLoading: activeQuery.isLoading,
    isFetchingNextPage: activeQuery.isFetchingNextPage,
    rememberMember,
  };
}
