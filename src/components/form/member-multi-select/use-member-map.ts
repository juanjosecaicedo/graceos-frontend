"use client";

import { useMemo } from "react";
import { useQueries } from "@tanstack/react-query";
import { MembersApi } from "@/modules/members/api-client/members";
import type { MemberResource } from "@/modules/members/types/members";
import type { MemberMultiSelectItem } from "./types";

interface UseMemberMapParams {
  selectedIds: number[];
  initialMembers: MemberMultiSelectItem[];
  members: MemberResource[];
  cachedSelections: Record<number, MemberMultiSelectItem>;
}

export function useMemberMap({
  selectedIds,
  initialMembers,
  members,
  cachedSelections,
}: UseMemberMapParams): Map<number, MemberMultiSelectItem> {
  const knownIds = useMemo(() => {
    const ids = new Set<number>();
    initialMembers.forEach((m) => ids.add(Number(m.id)));
    members.forEach((m) => ids.add(Number(m.id)));
    Object.keys(cachedSelections).forEach((k) => ids.add(Number(k)));
    return ids;
  }, [initialMembers, members, cachedSelections]);

  const missingIds = useMemo(
    () => selectedIds.filter((id) => id > 0 && !knownIds.has(id)),
    [selectedIds, knownIds],
  );

  const fetchedMissing = useQueries({
    queries: missingIds.map((memberId) => ({
      queryKey: ["members", "show", memberId],
      queryFn: () => MembersApi.get(memberId),
      staleTime: 5 * 60 * 1000,
    })),
  });

  return useMemo(() => {
    const map = new Map<number, MemberMultiSelectItem>();
    for (const item of initialMembers) map.set(Number(item.id), item);
    for (const q of fetchedMissing) {
      const m = q.data?.data;
      if (m) {
        map.set(Number(m.id), {
          id: Number(m.id),
          full_name: m.attributes.full_name,
          color: m.attributes.color,
          avatar_url: m.attributes.avatar_url,
          document_number: m.attributes.document_number,
        });
      }
    }
    for (const m of members) {
      map.set(Number(m.id), {
        id: Number(m.id),
        full_name: m.attributes.full_name,
        color: m.attributes.color,
        avatar_url: m.attributes.avatar_url,
        document_number: m.attributes.document_number,
      });
    }
    for (const [key, item] of Object.entries(cachedSelections)) {
      map.set(Number(key), item);
    }
    return map;
  }, [initialMembers, fetchedMissing, members, cachedSelections]);
}

